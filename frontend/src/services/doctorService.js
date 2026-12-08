import { apiRequest } from './api';

export const fetchDoctors = () => apiRequest('/doctors');

export const fetchDoctorById = (id) => apiRequest(`/doctors/${id}`);
