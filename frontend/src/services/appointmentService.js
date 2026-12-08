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

export const cancelAppointment = (appointmentId) =>
  apiRequest(`/appointments/${encodeURIComponent(appointmentId)}/cancel`, {
    method: 'PATCH',
  });

export const fetchDoctorAppointments = (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') {
    params.set('status', filters.status);
  }
  const qs = params.toString();
  return apiRequest(`/appointments/doctor${qs ? `?${qs}` : ''}`);
};

export const updateAppointmentStatus = (appointmentId, status) =>
  apiRequest(`/appointments/${encodeURIComponent(appointmentId)}/status`, {
    method: 'PATCH',
    body: { status },
  });
