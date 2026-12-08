require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seed = async () => {
  await connectDB();
  await User.deleteMany();
  await Doctor.deleteMany();

  const hashed = await bcrypt.hash('password123', 10);

  const admin = await User.create({ name: 'Admin', email: 'admin@test.com', password: hashed, role: 'admin' });
  const patient = await User.create({ name: 'Patient One', email: 'patient@test.com', password: hashed, role: 'patient' });
  const doctorUser = await User.create({ name: 'Dr. Smith', email: 'doctor@test.com', password: hashed, role: 'doctor' });

  await Doctor.create({ user: doctorUser._id, specialty: 'Cardiology', availableSlots: ['09:00', '10:00', '11:00'] });

  console.log('Seeded successfully');
  process.exit();
};

seed().catch(err => { console.error(err); process.exit(1); });
