import { apiRequest } from './api';

export const fetchBookedSlots = (doctorId, date) =>
  apiRequest(
    `/appointments/slots?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`
  );

export const bookAppointment = (payload) =>
  apiRequest('/appointments', {
    method: 'POST',
    body: payload,
  });

export const fetchMyAppointments = () => apiRequest('/appointments/my');

export const cancelAppointment = (appointmentNo) =>
  apiRequest(`/appointments/${encodeURIComponent(appointmentNo)}/cancel`, {
    method: 'PATCH',
  });

export const fetchDoctorAppointments = (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') {
    params.set('status', filters.status);
  }
  if (filters.date) {
    params.set('date', filters.date);
  }
  const qs = params.toString();
  return apiRequest(`/appointments/doctor${qs ? `?${qs}` : ''}`);
};

export const updateAppointmentStatus = (appointmentNo, status) =>
  apiRequest(`/appointments/${encodeURIComponent(appointmentNo)}/status`, {
    method: 'PATCH',
    body: { status },
  });
