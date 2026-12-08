const router = require('express').Router();
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const cache = require('../cache');

const CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs — public, cached
router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find();
    cache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/hubs/:id — agent only, invalidates cache
router.patch('/:id', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    // Invalidate cache so next GET is a MISS
    cache.del(CACHE_KEY);
    res.json({ success: true, hub });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
