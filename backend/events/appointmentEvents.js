import { EventEmitter } from 'node:events';

class AppointmentEventEmitter extends EventEmitter {}

const appointmentEvents = new AppointmentEventEmitter();

export const APPOINTMENT_EVENTS = {
  BOOKED: 'appointment-booked',
  CANCELLED: 'appointment:cancelled',
  STATUS_UPDATED: 'appointment:statusUpdated',
};

export default appointmentEvents;
