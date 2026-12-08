import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

const INITIAL_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    email: 'aarav.mehta@medislot.in',
    specialty: 'General Physician',
    department: 'General Medicine',
    qualification: 'MBBS, MD (Internal Medicine)',
    experienceYears: 9,
    consultationFee: 500,
    availableSlots: [
      '09:00 AM',
      '09:30 AM',
      '10:00 AM',
      '10:30 AM',
      '11:00 AM',
      '02:00 PM',
      '02:30 PM',
      '03:00 PM',
      '04:00 PM',
    ],
  },
  {
    name: 'Dr. Priya Nair',
    email: 'priya.nair@medislot.in',
    specialty: 'Cardiologist',
    department: 'Cardiology',
    qualification: 'MBBS, DM (Cardiology)',
    experienceYears: 12,
    consultationFee: 800,
    availableSlots: [
      '09:30 AM',
      '10:00 AM',
      '11:00 AM',
      '11:30 AM',
      '02:00 PM',
      '03:00 PM',
      '03:30 PM',
      '04:30 PM',
    ],
  },
  {
    name: 'Dr. Rohan Kulkarni',
    email: 'rohan.kulkarni@medislot.in',
    specialty: 'Dermatologist',
    department: 'Dermatology',
    qualification: 'MBBS, MD (Dermatology)',
    experienceYears: 7,
    consultationFee: 650,
    availableSlots: [
      '09:00 AM',
      '10:00 AM',
      '10:30 AM',
      '11:30 AM',
      '02:30 PM',
      '03:00 PM',
      '04:00 PM',
      '04:30 PM',
    ],
  },
  {
    name: 'Dr. Ananya Sharma',
    email: 'ananya.sharma@medislot.in',
    specialty: 'Pediatrician',
    department: 'Pediatrics',
    qualification: 'MBBS, MD (Pediatrics)',
    experienceYears: 10,
    consultationFee: 550,
    availableSlots: [
      '09:00 AM',
      '09:30 AM',
      '10:30 AM',
      '11:00 AM',
      '02:00 PM',
      '02:30 PM',
      '03:30 PM',
      '04:00 PM',
    ],
  },
];

export const ensureInitialDoctors = async () => {
  const count = await Doctor.countDocuments();
  if (count > 0) return { seeded: false, count };

  for (const item of INITIAL_DOCTORS) {
    let doctorUser = await User.findOne({ email: item.email });
    if (!doctorUser) {
      doctorUser = await User.create({
        name: item.name,
        email: item.email,
        password: 'Doctor@123',
        role: 'doctor',
      });
    }

    const doctor = await Doctor.create({
      user: doctorUser._id,
      name: item.name,
      specialty: item.specialty,
      department: item.department,
      qualification: item.qualification,
      experienceYears: item.experienceYears,
      consultationFee: item.consultationFee,
      availableSlots: item.availableSlots,
    });

    doctorUser.doctorProfile = doctor._id;
    await doctorUser.save();
  }

  console.log(`Seeded ${INITIAL_DOCTORS.length} clinic doctors.`);
  return { seeded: true, count: INITIAL_DOCTORS.length };
};

const isDirectRun =
  process.argv[1] && process.argv[1].endsWith('seedDoctors.js');

if (isDirectRun) {
  connectDB()
    .then(() => ensureInitialDoctors())
    .then((result) => {
      console.log('Seed check complete:', result);
      return mongoose.disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}
