import appointmentEvents, { APPOINTMENT_EVENTS } from '../events/appointmentEvents.js';

let initialized = false;

export const registerAppointmentListeners = () => {
  if (initialized) return;
  initialized = true;

  appointmentEvents.on(APPOINTMENT_EVENTS.CREATED, (appointment) => {
    console.log(
      `[Event] Appointment booked: ${appointment.appointmentNo} (${appointment.visitType}) for ${appointment.date} ${appointment.timeSlot}`
    );
  });

  appointmentEvents.on(APPOINTMENT_EVENTS.CANCELLED, (appointment) => {
    console.log(`[Event] Appointment cancelled: ${appointment.appointmentNo}`);
  });

  appointmentEvents.on(APPOINTMENT_EVENTS.STATUS_UPDATED, ({ appointmentNo, status }) => {
    console.log(`[Event] Appointment ${appointmentNo} status updated -> ${status}`);
  });
};
