import axios from 'axios';

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.startsWith('10.') ||
    window.location.hostname.startsWith('192.168.'));

const isVercelHost =
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('.vercel.app');

const RENDER_URL = 'https://crestview-realty.onrender.com';

export const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (isVercelHost && !isLocalHost ? `${RENDER_URL}/api` : '/api');

export const BACKEND_BASE_URL =
  process.env.REACT_APP_BACKEND_URL ||
  (isVercelHost && !isLocalHost ? RENDER_URL : '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 70000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crest_jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('crest_jwt');
      localStorage.removeItem('crest_user');
    }
    return Promise.reject(error);
  }
);

export function resolveImageUrl(url) {
  if (!url) {
    return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1000&q=80';
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return `${BACKEND_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatCurrency(amount, transactionType) {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
  return transactionType === 'RENT' ? `${formatted}/mo` : formatted;
}

export default api;
