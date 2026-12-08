import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

const INITIAL_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: true,
    accountEmail: 'aarav.mehta@medislot.in',
    accountPhone: '9876543210',
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
    accountEmail: 'priya.nair@medislot.in',
    accountPhone: '9876543211',
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: true,
    accountEmail: 'rohan.kulkarni@medislot.in',
    accountPhone: '9876543212',
  },
  {
    name: 'Dr. Vikram Rao',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: false,
    accountEmail: null,
    accountPhone: null,
  },
];

export const ensureInitialDoctors = async () => {
  const count = await Doctor.countDocuments();
  if (count > 0) return { seeded: false, count };

  for (const item of INITIAL_DOCTORS) {
    const doctor = await Doctor.create({
      name: item.name,
      specialization: item.specialization,
      consultationFee: item.consultationFee,
      isAvailable: item.isAvailable,
    });

    if (item.accountEmail) {
      const existingUser = await User.findOne({ email: item.accountEmail });
      if (!existingUser) {
        await User.create({
          name: item.name,
          email: item.accountEmail,
          password: 'Doctor@123',
          phone: item.accountPhone,
          role: 'doctor',
          doctorId: doctor._id,
        });
      }
    }
  }

  console.log(`Seeded ${INITIAL_DOCTORS.length} doctors (1 unavailable) and doctor accounts.`);
  return { seeded: true, count: INITIAL_DOCTORS.length };
};

const isDirectRun =
  process.argv[1] && process.argv[1].endsWith('seedDoctors.js');

if (isDirectRun) {
  connectDB()
    .then(async () => {
      await ensureInitialDoctors();
      await mongoose.disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}
