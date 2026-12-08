import { apiRequest } from './api';

export const loginUser = (credentials) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  });

export const registerUser = (payload) =>
  apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });

export const fetchCurrentUser = (token) =>
  apiRequest('/auth/me', {
    method: 'GET',
    token,
  });
