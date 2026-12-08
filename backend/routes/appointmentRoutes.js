const router = require('express').Router();
const { bookAppointment, getMyAppointments, getDoctorAppointments, cancelAppointment, updateStatus } = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

router.post('/',            authGuard, authorize('patient'), validateAppointment, bookAppointment);
router.get('/my',           authGuard, authorize('patient'), getMyAppointments);
router.get('/doctor',       authGuard, authorize('doctor'),  getDoctorAppointments);
router.patch('/:id/cancel', authGuard, authorize('patient'), cancelAppointment);
router.patch('/:id/status', authGuard, authorize('doctor'),  updateStatus);

module.exports = router;
