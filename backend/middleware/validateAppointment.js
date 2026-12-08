const validateAppointment = (req, res, next) => {
  const { doctor, date, slot } = req.body;
  if (!doctor || !date || !slot)
    return res.status(400).json({ message: 'doctor, date, and slot are required' });
  next();
};

module.exports = validateAppointment;
