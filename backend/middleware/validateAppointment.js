import mongoose from 'mongoose';
import { ALLOWED_TIME_SLOTS, VISIT_TYPES } from '../models/Appointment.js';
import { getTodayUtcMidnight, parseUtcMidnightDate } from '../utils/dateUtils.js';

export const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const parsedDate = parseUtcMidnightDate(date);
  if (!parsedDate) {
    return res.status(400).json({
      success: false,
      message: 'A valid appointment date (YYYY-MM-DD) is required.',
    });
  }

  const todayUtc = getTodayUtcMidnight();
  if (parsedDate.getTime() < todayUtc.getTime()) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  const resolvedVisitType = visitType === undefined ? 'in-person' : visitType;
  if (!VISIT_TYPES.includes(resolvedVisitType)) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be either "in-person" or "video".',
    });
  }

  req.validatedAppointment = {
    doctorId,
    date: parsedDate,
    timeSlot,
    visitType: resolvedVisitType,
  };

  return next();
};

export default validateAppointment;
