import Appointment, { APPOINTMENT_STATUSES, VISIT_TYPES } from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import appointmentEvents, { APPOINTMENT_EVENTS } from '../events/appointmentEvents.js';
import { calculatePayableFee } from '../services/feeService.js';
import {
  generateAppointmentNo,
  getBookedSlotsForDoctorDate,
  isSlotBooked,
  isValidStatusTransition,
} from '../services/appointmentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getTodayIsoDate, isValidIsoDate } from '../utils/dateUtils.js';

export const getDoctorBookedSlots = asyncHandler(async (req, res) => {
  const { doctorId, date } = req.query;

  if (!doctorId || !date || !isValidIsoDate(date)) {
    return res.status(400).json({
      success: false,
      message: 'Valid doctorId and date (YYYY-MM-DD) are required.',
    });
  }

  const bookedSlots = await getBookedSlotsForDoctorDate({ doctorId, date });
  return res.status(200).json({
    success: true,
    bookedSlots,
  });
});

export const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType, notes } = req.body;

  if (!doctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({
      success: false,
      message: 'Doctor, date, time slot, and visit type are required.',
    });
  }

  if (!isValidIsoDate(date)) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date must be in YYYY-MM-DD format.',
    });
  }

  if (date < getTodayIsoDate()) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'Visit type must be either in-person or video.',
    });
  }

  const doctor = await Doctor.findOne({ _id: doctorId, isActive: true });
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Selected doctor was not found.',
    });
  }

  if (!doctor.availableSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: 'Selected time slot is not available for this doctor.',
    });
  }

  const taken = await isSlotBooked({ doctorId: doctor._id, date, timeSlot });
  if (taken) {
    return res.status(409).json({
      success: false,
      message: 'This time slot is already booked. Please choose another slot.',
    });
  }

  const fee = calculatePayableFee(doctor.consultationFee, visitType);
  let appointmentNo = generateAppointmentNo(date);

  // Ensure uniqueness in the unlikely event of collision
  while (await Appointment.exists({ appointmentNo })) {
    appointmentNo = generateAppointmentNo(date);
  }

  const appointment = await Appointment.create({
    appointmentNo,
    patient: req.user._id,
    doctor: doctor._id,
    doctorName: doctor.name,
    date,
    timeSlot,
    visitType,
    status: 'booked',
    fee,
    notes: notes ? String(notes).trim() : '',
  });

  appointmentEvents.emit(APPOINTMENT_EVENTS.CREATED, appointment);

  return res.status(201).json({
    success: true,
    appointment,
  });
});

export const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate('doctor', 'name specialty department consultationFee')
    .sort({ date: -1, createdAt: -1 })
    .lean();

  return res.status(200).json({
    success: true,
    appointments,
  });
});

export const cancelMyAppointment = asyncHandler(async (req, res) => {
  const { appointmentNo } = req.params;

  const appointment = await Appointment.findOne({
    appointmentNo,
    patient: req.user._id,
  });

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: `Cannot cancel an appointment with status "${appointment.status}".`,
    });
  }

  appointment.status = 'cancelled';
  await appointment.save();

  appointmentEvents.emit(APPOINTMENT_EVENTS.CANCELLED, appointment);

  return res.status(200).json({
    success: true,
    appointment,
  });
});

export const getDoctorAppointments = asyncHandler(async (req, res) => {
  const doctor =
    (req.user.doctorProfile && (await Doctor.findById(req.user.doctorProfile).lean())) ||
    (await Doctor.findOne({ user: req.user._id }).lean());

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not linked to this account.',
    });
  }

  const filter = { doctor: doctor._id };
  if (req.query.status && APPOINTMENT_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.date && isValidIsoDate(req.query.date)) {
    filter.date = req.query.date;
  }

  const appointments = await Appointment.find(filter)
    .populate('patient', 'name email phone')
    .sort({ date: 1, timeSlot: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    doctor,
    appointments,
  });
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { appointmentNo } = req.params;
  const { status } = req.body;

  if (!status || !APPOINTMENT_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid appointment status.',
    });
  }

  const doctor =
    (req.user.doctorProfile && (await Doctor.findById(req.user.doctorProfile).lean())) ||
    (await Doctor.findOne({ user: req.user._id }).lean());

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not linked to this account.',
    });
  }

  const appointment = await Appointment.findOne({
    appointmentNo,
    doctor: doctor._id,
  });

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found for this doctor.',
    });
  }

  if (!isValidStatusTransition(appointment.status, status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot transition appointment from "${appointment.status}" to "${status}".`,
    });
  }

  appointment.status = status;
  await appointment.save();

  appointmentEvents.emit(APPOINTMENT_EVENTS.STATUS_UPDATED, {
    appointmentNo: appointment.appointmentNo,
    status: appointment.status,
  });

  return res.status(200).json({
    success: true,
    appointment,
  });
});
