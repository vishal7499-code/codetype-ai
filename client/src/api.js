import axios from 'axios';

export const TOKEN_KEY = 'ct_token';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn server errors into a simple message
export const errMsg = (err) => err?.response?.data?.message || 'Something went wrong. Please try again.';

export default api;
