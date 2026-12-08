import crypto from 'node:crypto';
import Appointment from '../models/Appointment.js';

const FORWARD_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export const generateAppointmentNo = () => {
  const timestamp = Date.now();
  const randomDigits = crypto.randomInt(100, 1000);
  return `MS${timestamp}${randomDigits}`;
};

export const isSlotBooked = async ({ doctorId, date, timeSlot }) => {
  const existing = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  }).lean();
  return Boolean(existing);
};

export const getBookedSlotsForDoctorDate = async ({ doctorId, date }) => {
  const rows = await Appointment.find({
    doctorId,
    date,
    status: { $ne: 'cancelled' },
  })
    .select('timeSlot -_id')
    .lean();

  return rows.map((row) => row.timeSlot);
};

export const isValidForwardTransition = (currentStatus, nextStatus) =>
  FORWARD_TRANSITIONS[currentStatus] === nextStatus;

export const getNextAllowedStatus = (currentStatus) =>
  FORWARD_TRANSITIONS[currentStatus] || null;
