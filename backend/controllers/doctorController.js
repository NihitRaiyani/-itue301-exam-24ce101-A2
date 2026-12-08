import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import cache, {
  DOCTORS_CACHE_KEY,
  DOCTORS_CACHE_TTL_SECONDS,
} from '../utils/cache.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDoctors = asyncHandler(async (req, res) => {
  const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

  if (cachedDoctors !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({
      success: true,
      doctors: cachedDoctors,
    });
  }

  const doctors = await Doctor.find({})
    .select('-__v')
    .sort({ name: 1 })
    .lean();

  cache.set(DOCTORS_CACHE_KEY, doctors, DOCTORS_CACHE_TTL_SECONDS);
  res.set('X-Cache', 'MISS');

  return res.status(200).json({
    success: true,
    doctors,
  });
});

export const updateDoctor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctor ID.',
    });
  }

  const allowedFields = ['name', 'specialization', 'consultationFee', 'isAvailable'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const doctor = await Doctor.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).select('-__v');

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    });
  }

  // Invalidate cached doctors list after availability or profile update
  cache.del(DOCTORS_CACHE_KEY);

  return res.status(200).json({
    success: true,
    doctor,
  });
});
