import Doctor from '../models/Doctor.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({ isActive: true })
    .select('-__v')
    .sort({ name: 1 })
    .lean();

  res.status(200).json({
    success: true,
    doctors,
  });
});

export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).select('-__v').lean();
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
