import appointmentEvents, { APPOINTMENT_EVENTS } from '../events/appointmentEvents.js';

let isRegistered = false;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const handleAppointmentBooked = async (payload) => {
  try {
    if (!payload || !payload.appointmentNo) {
      throw new Error('Missing appointmentNo in appointment-booked event payload.');
    }

    const startTime = new Date().toISOString();
    const dateLabel =
      payload.date instanceof Date
        ? payload.date.toISOString().slice(0, 10)
        : String(payload.date || '').slice(0, 10);

    console.log(
      `[REMINDER] start ${startTime} appointment=${payload.appointmentNo} doctor="${payload.doctorName}" date=${dateLabel} slot=${payload.timeSlot}`
    );

    if (payload.simulateError) {
      throw new Error('Simulated SMS gateway failure');
    }

    await sleep(2000);

    const doneTime = new Date().toISOString();
    console.log(
      `[REMINDER] done ${doneTime} appointment=${payload.appointmentNo} (SMS reminder delivered)`
    );
  } catch (error) {
    console.error(
      `[REMINDER] error ${new Date().toISOString()} ${error.message}`
    );
  }
};

export const registerReminderListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on(APPOINTMENT_EVENTS.BOOKED, (payload) => {
    void handleAppointmentBooked(payload);
  });
};

registerReminderListener();
