import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({})
    .select('-__v')
    .sort({ name: 1 })
    .lean();

  res.status(200).json({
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

  return res.status(200).json({
    success: true,
    doctor,
  });
});
