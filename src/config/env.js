export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const APP_INSIGHTS_CONNECTION_STRING =
  import.meta.env.VITE_APP_INSIGHTS_CONNECTION_STRING || '';
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';
