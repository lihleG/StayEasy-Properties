// VITE_API_URL overrides these if you set it
export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : 'https://stayeasy-backend.onrender.com');
