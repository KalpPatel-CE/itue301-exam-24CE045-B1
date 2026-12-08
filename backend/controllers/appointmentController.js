const Appointment = require('../models/Appointment');
const appointmentEvents = require('../events/appointmentEvents');

exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctor, date, slot } = req.body;
    const appointment = await Appointment.create({ patient: req.user._id, doctor, date, slot });
    appointmentEvents.emit('appointment:booked', appointment);
    res.status(201).json(appointment);
  } catch (err) { next(err); }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id }).populate('doctor');
    res.json(appointments);
  } catch (err) { next(err); }
};

exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const { Doctor } = require('../models/Doctor');
    const doctorDoc = await require('../models/Doctor').findOne({ user: req.user._id });
    const appointments = await Appointment.find({ doctor: doctorDoc._id }).populate('patient', 'name email');
    res.json(appointments);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appointment);
  } catch (err) { next(err); }
};
