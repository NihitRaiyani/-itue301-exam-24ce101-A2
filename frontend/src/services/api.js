const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const STORAGE_KEY = 'medislot_auth';

export const getStoredToken = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
};

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, token, headers = {} } = options;
  const authToken = token ?? getStoredToken();

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (authToken) {
    requestHeaders.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Unable to reach the MediSlot server. Please verify the backend is running.'
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const err = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    throw err;
  }

  return payload;
}

export { STORAGE_KEY };
