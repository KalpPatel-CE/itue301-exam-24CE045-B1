module.exports = (emitter) => {
  emitter.on('appointment:booked', (appointment) => {
    console.log(`[Reminder] Appointment booked: patient=${appointment.patient}, doctor=${appointment.doctor}, date=${appointment.date}, slot=${appointment.slot}`);
  });
};
