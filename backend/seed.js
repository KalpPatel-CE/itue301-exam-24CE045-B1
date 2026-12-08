require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seed = async () => {
  await connectDB();

  const hashed = await bcrypt.hash('password123', 10);

  // Seed patient
  const patientExists = await User.findOne({ email: 'patient@medislot.com' });
  if (!patientExists)
    await User.create({ name: 'Riya Sharma', email: 'patient@medislot.com', password: hashed, phone: '9123456780', role: 'patient' });

  // Seed doctor user and link to a Doctor record
  let doctorUser = await User.findOne({ email: 'doctor@medislot.com' });
  if (!doctorUser)
    doctorUser = await User.create({ name: 'Dr. Arjun Mehta', email: 'doctor@medislot.com', password: hashed, phone: '9876543210', role: 'doctor' });

  // Seed Doctor records if none exist
  const count = await Doctor.countDocuments();
  if (count === 0) {
    await Doctor.insertMany([
      { userId: doctorUser._id, name: 'Dr. Arjun Mehta',  specialization: 'Cardiology',    consultationFee: 800,  isAvailable: true  },
      { name: 'Dr. Priya Nair',    specialization: 'Dermatology',   consultationFee: 600,  isAvailable: true  },
      { name: 'Dr. Sameer Khan',   specialization: 'Orthopedics',   consultationFee: 1200, isAvailable: true  },
      { name: 'Dr. Neha Joshi',    specialization: 'Neurology',     consultationFee: 1500, isAvailable: true  },
      { name: 'Dr. Ravi Verma',    specialization: 'Ophthalmology', consultationFee: 500,  isAvailable: false },
    ]);
    console.log('Doctors seeded');
  } else {
    // Ensure the doctor user is linked to their Doctor record
    await Doctor.updateOne({ name: doctorUser.name, userId: { $exists: false } }, { $set: { userId: doctorUser._id } });
    await Doctor.updateOne({ name: doctorUser.name }, { $set: { userId: doctorUser._id } });
    console.log('Doctor userId linked');
  }

  console.log('Seeding complete');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
