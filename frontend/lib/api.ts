import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
};

// Restaurant API
export const restaurantAPI = {
  getAll: (params?: { category?: string; search?: string }) =>
    api.get('/restaurants', { params }),
  getById: (id: number) => api.get(`/restaurants/${id}`),
  getMenu: (id: number) => api.get(`/restaurants/${id}/menu`),
  create: (data: any) => api.post('/restaurants', data),
  update: (id: number, data: any) => api.put(`/restaurants/${id}`, data),
  getCategories: () => api.get('/restaurants/api/categories'),
};

// Menu API
export const menuAPI = {
  create: (data: any) => api.post('/menu', data),
  update: (id: number, data: any) => api.put(`/menu/${id}`, data),
  delete: (id: number) => api.delete(`/menu/${id}`),
  getById: (id: number) => api.get(`/menu/${id}`),
};

// Order API
export const orderAPI = {
  create: (data: any) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id: number) => api.get(`/orders/${id}`),
  updateStatus: (id: number, status: string) =>
    api.patch(`/orders/${id}/status`, { status }),
  getRestaurantOrders: () => api.get('/orders/restaurant/orders'),
  getAvailableOrders: () => api.get('/orders/driver/available'),
  assignDriver: (id: number) => api.post(`/orders/${id}/assign-driver`),
  getMyDeliveries: () => api.get('/orders/driver/my-deliveries'),
};

export default api;

