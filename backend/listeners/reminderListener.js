const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${new Date().toISOString()} — Appointment ${data.appointmentNo} for Dr. ${data.doctorName} on ${data.date} at ${data.timeSlot}`);
  } catch (err) {
    console.error('[REMINDER] error:', err.message);
  }
});
