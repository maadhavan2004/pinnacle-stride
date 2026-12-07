export const API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api/v1';

export const APP_URL =
  import.meta.env.VITE_APP_URL ||
  import.meta.env.NEXT_PUBLIC_APP_URL ||
  'http://localhost:3000';
