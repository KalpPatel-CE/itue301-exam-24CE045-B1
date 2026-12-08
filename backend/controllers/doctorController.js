const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');

const cache = new NodeCache({ stdTTL: 60 });
const CACHE_KEY = 'doctors:all';

exports.getDoctors = async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, data: cached });
    }
    const doctors = await Doctor.find();
    cache.set(CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, data: doctors });
  } catch (err) { next(err); }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    doctor.isAvailable = req.body.isAvailable !== undefined
      ? req.body.isAvailable
      : !doctor.isAvailable;

    await doctor.save();
    cache.del(CACHE_KEY);
    res.json({ success: true, data: doctor });
  } catch (err) { next(err); }
};
