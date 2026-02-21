import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const booksAPI = {
  getAll: (params) => api.get('/books', { params }),
  getById: (id) => api.get(`/books/${id}`),
  create: (data) => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id) => api.delete(`/books/${id}`),
};

export const readersAPI = {
  getAll: (params) => api.get('/readers', { params }),
  getById: (id) => api.get(`/readers/${id}`),
  create: (data) => api.post('/readers', data),
  update: (id, data) => api.put(`/readers/${id}`, data),
  delete: (id) => api.delete(`/readers/${id}`),
};

export const loansAPI = {
  getAll: (params) => api.get('/loans', { params }),
  create: (data) => api.post('/loans', data),
  return: (id) => api.post(`/loans/${id}/return`),
};

export const statisticsAPI = {
  get: () => api.get('/statistics'),
};




