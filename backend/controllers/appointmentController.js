import mongoose from 'mongoose';
import Appointment, { APPOINTMENT_STATUSES } from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import appointmentEvents, { APPOINTMENT_EVENTS } from '../events/appointmentEvents.js';
import { calculatePayableFee } from '../services/feeService.js';
import {
  generateAppointmentNo,
  getBookedSlotsForDoctorDate,
  isSlotBooked,
  isValidForwardTransition,
} from '../services/appointmentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseUtcMidnightDate } from '../utils/dateUtils.js';

const findAppointmentByIdentifier = async (idOrNo) => {
  if (mongoose.isValidObjectId(idOrNo)) {
    return Appointment.findById(idOrNo);
  }
  if (/^MS\d+$/.test(String(idOrNo || ''))) {
    return Appointment.findOne({ appointmentNo: idOrNo });
  }
  return 'INVALID_ID';
};

export const getDoctorBookedSlots = asyncHandler(async (req, res) => {
  const { doctorId, date } = req.query;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Valid doctorId is required.',
    });
  }

  const parsedDate = parseUtcMidnightDate(date);
  if (!parsedDate) {
    return res.status(400).json({
      success: false,
      message: 'Valid date (YYYY-MM-DD) is required.',
    });
  }

  const bookedSlots = await getBookedSlotsForDoctorDate({
    doctorId,
    date: parsedDate,
  });

  return res.status(200).json({
    success: true,
    bookedSlots,
  });
});

export const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.validatedAppointment;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'Selected doctor does not exist or is currently unavailable.',
    });
  }

  const slotTaken = await isSlotBooked({
    doctorId: doctor._id,
    date,
    timeSlot,
  });

  if (slotTaken) {
    return res.status(409).json({
      success: false,
      message: 'This time slot is already booked. Please choose another slot.',
    });
  }

  // Always calculate fee on server, ignoring any fee sent by client
  const fee = calculatePayableFee(doctor.consultationFee, visitType);

  let appointmentNo = generateAppointmentNo();
  while (await Appointment.exists({ appointmentNo })) {
    appointmentNo = generateAppointmentNo();
  }

  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId: doctor._id,
    date,
    timeSlot,
    visitType,
    fee,
    status: 'booked',
  });

  await appointment.populate('doctorId', 'name specialization');

  appointmentEvents.emit(APPOINTMENT_EVENTS.BOOKED, {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
  });

  return res.status(201).json({
    success: true,
    appointment,
  });
});

export const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate('doctorId', 'name specialization')
    .sort({ date: -1, createdAt: -1 })
    .lean();

  return res.status(200).json({
    success: true,
    appointments,
  });
});

export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await findAppointmentByIdentifier(req.params.id);

  if (appointment === 'INVALID_ID') {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (String(appointment.patientId) !== String(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to cancel another patient\'s appointment.',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: `Cannot cancel appointment with status "${appointment.status}". Only booked appointments can be cancelled.`,
    });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  appointmentEvents.emit(APPOINTMENT_EVENTS.CANCELLED, appointment);

  return res.status(200).json({
    success: true,
    appointment,
  });
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};

  if (!status || !APPOINTMENT_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid appointment status.',
    });
  }

  const appointment = await findAppointmentByIdentifier(req.params.id);

  if (appointment === 'INVALID_ID') {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (req.user.role === 'doctor') {
    const doctorUser = await User.findById(req.user.id).select('doctorId').lean();
    if (
      doctorUser?.doctorId &&
      String(doctorUser.doctorId) !== String(appointment.doctorId)
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only update status for your own appointments.',
      });
    }
  }

  if (!isValidForwardTransition(appointment.status, status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition from "${appointment.status}" to "${status}". Allowed forward flow: booked -> checked-in -> in-consultation -> completed.`,
    });
  }

  appointment.status = status;
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  appointmentEvents.emit(APPOINTMENT_EVENTS.STATUS_UPDATED, {
    appointmentNo: appointment.appointmentNo,
    status: appointment.status,
  });

  return res.status(200).json({
    success: true,
    appointment,
  });
});

export const getDoctorAppointments = asyncHandler(async (req, res) => {
  const doctorUser = await User.findById(req.user.id).select('-password').lean();
  if (!doctorUser) {
    return res.status(401).json({
      success: false,
      message: 'Doctor account not found.',
    });
  }

  let doctor = doctorUser.doctorId
    ? await Doctor.findById(doctorUser.doctorId).lean()
    : null;

  if (!doctor) {
    doctor = await Doctor.findOne({ name: doctorUser.name }).lean();
  }

  if (!doctor && req.user.role !== 'admin') {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not linked to this account.',
    });
  }

  const filter = doctor ? { doctorId: doctor._id } : {};
  if (req.query.status && APPOINTMENT_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const appointments = await Appointment.find(filter)
    .populate('patientId', 'name email phone')
    .populate('doctorId', 'name specialization')
    .sort({ date: 1, timeSlot: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    doctor,
    appointments,
  });
});
