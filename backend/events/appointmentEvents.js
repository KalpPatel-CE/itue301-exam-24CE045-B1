const EventEmitter = require('events');
const appointmentEvents = new EventEmitter();

require('../listeners/reminderListener')(appointmentEvents);

module.exports = appointmentEvents;
