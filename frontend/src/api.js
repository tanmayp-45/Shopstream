import axios from 'axios';

// In Docker, Nginx routes /api/* to the backend services
const API_BASE = '/api';

export const productAPI = {
  getAll: () => axios.get(`${API_BASE}/products`),
  getById: (id) => axios.get(`${API_BASE}/products/${id}`),
  create: (data) => axios.post(`${API_BASE}/products`, data),
  update: (id, data) => axios.put(`${API_BASE}/products/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE}/products/${id}`),
};

export const orderAPI = {
  getAll: () => axios.get(`${API_BASE}/orders`),
  getById: (id) => axios.get(`${API_BASE}/orders/${id}`),
  create: (data) => axios.post(`${API_BASE}/orders`, data),
  updateStatus: (id, status) => axios.put(`${API_BASE}/orders/${id}/status`, { status }),
  cancel: (id) => axios.delete(`${API_BASE}/orders/${id}`),
};
