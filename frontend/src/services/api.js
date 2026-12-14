import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'devtrack_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('devtrack:unauthorized'));
    }

    const backendUnavailable =
      !error.response ||
      (error.response.status >= 500 &&
        (typeof error.response.data !== 'object' || !error.response.data?.message));

    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your backend connection.'
        : backendUnavailable
        ? 'DevTrack backend server is not running. Set MONGODB_URI in backend/.env and start the backend (cd backend; npm run dev).'
        : error.message) ||
      'An unexpected error occurred';

    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status;
    normalizedError.details = error.response?.data;
    return Promise.reject(normalizedError);
  }
);

export default api;
