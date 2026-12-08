import { EventEmitter } from 'node:events';

const appointmentEvents = new EventEmitter();

export const APPOINTMENT_EVENTS = {
  CREATED: 'appointment:created',
  CANCELLED: 'appointment:cancelled',
  STATUS_UPDATED: 'appointment:statusUpdated',
};

export default appointmentEvents;
