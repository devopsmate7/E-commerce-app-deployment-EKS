import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getCurrentUser: () => api.get('/api/auth/me'),
  sendOtp: (mobile_number) => api.post('/api/auth/send-otp', { mobile_number }),
  verifyOtp: (mobile_number, otp) => api.post('/api/auth/verify-otp', { mobile_number, otp }),
};

// Skills API (New - replaces courses)
export const skillsAPI = {
  getAll: (params) => api.get('/api/skills', { params }),
  getById: (id) => api.get(`/api/skills/${id}`),
  submit: (data) => api.post('/api/skills', data),
  update: (id, data) => api.put(`/api/skills/${id}`, data),
  delete: (id) => api.delete(`/api/skills/${id}`),
  getCategories: () => api.get('/api/skills/categories/list'),
  getMySkills: () => api.get('/api/skills/my/list'),
};

// Backward compatible - Courses API (maps to skills)
export const coursesAPI = {
  getAll: (params) => api.get('/api/courses', { params }),
  getById: (id) => api.get(`/api/courses/${id}`),
  getCategories: () => api.get('/api/courses/categories/list'),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/api/users/me'),
  getDashboard: () => api.get('/api/users/dashboard'),
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/api/notifications'),
  getUnread: () => api.get('/api/notifications/unread'),
  markRead: (id) => api.put(`/api/notifications/${id}/read`),
};

// Problems API (Share Your Problem / Solve The Problem)
export const problemsAPI = {
  getAll: (params) => api.get('/api/problems', { params }),
  getById: (id) => api.get(`/api/problems/${id}`),
  submit: (data) => api.post('/api/problems', data),
  updateStatus: (id, status, solved_by) => api.put(`/api/problems/${id}/status`, null, { params: { new_status: status, solved_by } }),
  delete: (id) => api.delete(`/api/problems/${id}`),
  getMyProblems: () => api.get('/api/problems/my/list'),
};

// Points & Leaderboard API
export const pointsAPI = {
  getLeaderboard: (limit = 10) => api.get('/api/leaderboard', { params: { limit } }),
  getUserPoints: (userId) => api.get(`/api/points/${userId}`),
  convertPoints: (points) => api.post('/api/points/convert', { points_to_convert: points }),
  redeemPoints: (userId, points) => api.post(`/api/points/redeem/${userId}`, { points_to_convert: points }),
};

export default api;
