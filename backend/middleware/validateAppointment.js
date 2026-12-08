const mongoose = require('mongoose');

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId))
    return res.status(400).json({ success: false, message: 'Invalid doctorId' });

  const parsed = new Date(date);
  if (!date || isNaN(parsed.getTime()))
    return res.status(400).json({ success: false, message: 'Invalid date' });

  const now = new Date();
  const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const inputUTC = Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
  if (inputUTC < todayUTC)
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' });

  if (!TIME_SLOTS.includes(timeSlot))
    return res.status(400).json({ success: false, message: `timeSlot must be one of: ${TIME_SLOTS.join(', ')}` });

  if (!['in-person', 'video'].includes(visitType))
    return res.status(400).json({ success: false, message: "visitType must be 'in-person' or 'video'" });

  next();
};

module.exports = validateAppointment;
