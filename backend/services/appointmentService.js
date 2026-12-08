import crypto from 'node:crypto';
import Appointment, { APPOINTMENT_STATUSES } from '../models/Appointment.js';

export const generateAppointmentNo = (dateStr) => {
  const compactDate = (dateStr || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const suffix = crypto.randomInt(1000, 9999);
  return `MS-${compactDate}-${suffix}`;
};

export const isSlotBooked = async ({ doctorId, date, timeSlot }) => {
  const existing = await Appointment.findOne({
    doctor: doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  }).lean();
  return Boolean(existing);
};

export const getBookedSlotsForDoctorDate = async ({ doctorId, date }) => {
  const rows = await Appointment.find({
    doctor: doctorId,
    date,
    status: { $ne: 'cancelled' },
  })
    .select('timeSlot -_id')
    .lean();

  return rows.map((row) => row.timeSlot);
};

export const isValidStatusTransition = (currentStatus, nextStatus) => {
  if (!APPOINTMENT_STATUSES.includes(nextStatus)) return false;
  if (currentStatus === nextStatus) return true;
  if (currentStatus === 'cancelled' || currentStatus === 'completed') return false;
  return true;
};
