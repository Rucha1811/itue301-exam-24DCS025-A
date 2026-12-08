function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  const errors = [];

  if (!destinationCity || destinationCity.trim() === '') {
    errors.push('destinationCity is required');
  }
  if (weightKg === undefined || weightKg === null || isNaN(Number(weightKg))) {
    errors.push('weightKg must be a number');
  } else {
    const w = Number(weightKg);
    if (w < 0.1 || w > 30) errors.push('weightKg must be between 0.1 and 30');
  }
  if (serviceType && !['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be "standard" or "express"');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join('; ') });
  }
  next();
}

module.exports = validateParcel;
