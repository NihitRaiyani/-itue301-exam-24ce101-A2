import { apiRequest } from './api';

export const fetchDoctors = () => apiRequest('/doctors');

export const updateDoctor = (id, payload) =>
  apiRequest(`/doctors/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
