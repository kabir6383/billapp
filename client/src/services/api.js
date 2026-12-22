import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Request interceptor - attach JWT token & custom server URL if configured
API.interceptors.request.use(
  (config) => {
    const customUrl = localStorage.getItem('billwave_server_url');
    if (customUrl) {
      config.baseURL = customUrl.endsWith('/api') ? customUrl : `${customUrl}/api`;
    }
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear and redirect
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const loginAdmin = (credentials) => API.post('/auth/login', credentials);
export const getMe = () => API.get('/auth/me');

// ─── Products ────────────────────────────────────────────────────────────────
export const getProducts = () => API.get('/products');
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const resetProducts = () => API.delete('/products/reset/all');
export const resetQuantities = () => API.post('/products/reset/quantities');

// ─── Bills ───────────────────────────────────────────────────────────────────
export const createBill = (data) => API.post('/bills', data);
export const getBills = (params) => API.get('/bills', { params });
export const exportSalesExcel = () => API.get('/bills/export/excel', { responseType: 'blob' });
export const resetSales = () => API.delete('/bills/reset/all');

// ─── Payment QR Settings ─────────────────────────────────────────────────────
export const getPaymentQR = () => API.get('/settings/qr');
export const updatePaymentQR = (data) => API.post('/settings/qr', data);

export default API;

