const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

const STATUS_TRANSITIONS = {
  'booked':          'checked-in',
  'checked-in':      'in-consultation',
  'in-consultation': 'completed',
};

exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const parsed  = new Date(date);
    const utcDate = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));

    const doctor = await Doctor.findById(doctorId);
    if (!doctor)           return res.status(400).json({ success: false, message: 'Doctor not found' });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available' });

    const clash = await Appointment.findOne({ doctorId, date: utcDate, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) return res.status(409).json({ success: false, message: 'Time slot already booked' });

    const fee           = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

    const appointment = await Appointment.create({
      appointmentNo, patientId: req.user.id, doctorId, date: utcDate, timeSlot, visitType, fee,
    });

    appointmentEvents.emit('appointment-booked', { appointmentNo, doctorName: doctor.name, date: utcDate, timeSlot });

    res.status(201).json({ success: true, data: appointment });
  } catch (err) { next(err); }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment
      .find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');
    res.json({ success: true, data: appointments });
  } catch (err) { next(err); }
};

exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found for this user' });

    const appointments = await Appointment
      .find({ doctorId: doctor._id })
      .sort({ date: -1, createdAt: -1 })
      .populate('patientId', 'name email phone');
    res.json({ success: true, data: appointments });
  } catch (err) { next(err); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id)
      return res.status(403).json({ success: false, message: 'Forbidden' });
    if (appointment.status !== 'booked')
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });

    appointment.status = 'cancelled';
    await appointment.save();
    res.json({ success: true, data: appointment });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const next_status = req.body.status;
    if (STATUS_TRANSITIONS[appointment.status] !== next_status)
      return res.status(400).json({
        success: false,
        message: `Invalid transition: '${appointment.status}' -> '${next_status}'. Expected '${STATUS_TRANSITIONS[appointment.status] || 'none'}'`,
      });

    appointment.status = next_status;
    await appointment.save();
    res.json({ success: true, data: appointment });
  } catch (err) { next(err); }
};
