const router = require('express').Router();
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const Customer = require('../models/Customer');

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function computeCharge(weightKg, serviceType) {
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') charge *= 1.5;
  return Math.round(charge);
}

function generateTrackingId() {
  return 'SP' + Date.now() + Math.floor(Math.random() * 1000);
}

// POST /api/v1/parcels — customer books a parcel
router.post('/', authGuard, authorize('customer', 'admin'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    // Validate origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(400).json({ success: false, message: 'Origin hub not found' });
    if (!hub.isOperational) return res.status(400).json({ success: false, message: 'Selected hub is not operational' });

    const charge = computeCharge(Number(weightKg), serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: Number(weightKg),
      serviceType,
      charge,
      status: 'booked',
    });

    // Emit event AFTER sending response — do not await
    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown',
    });

    res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my — customer sees own parcels
router.get('/my', authGuard, authorize('customer', 'admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/lookup/:trackingId — agent lookup by tracking ID
router.get('/lookup/:trackingId', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findOne({ trackingId: req.params.trackingId })
      .populate('originHubId', 'name city');
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    res.json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel — owner cancels own parcel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You are not the owner of this parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only parcels with status "booked" can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status — agent advances status
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
      return res.status(400).json({ success: false, message: `Cannot advance status from "${parcel.status}"` });
    }

    parcel.status = STATUS_FLOW[currentIndex + 1];
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
