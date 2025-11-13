import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getGoogleAuthUrl: () => `${API_URL}/auth/google`,
  getFacebookAuthUrl: () => `${API_URL}/auth/facebook`
};

// User API
export const userAPI = {
  getMe: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  searchUsers: (query) => api.get(`/users/search?query=${query}`)
};

// Events API
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getOne: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  getUpcoming: () => api.get('/events/upcoming/list')
};

// Birthdays API
export const birthdaysAPI = {
  getAll: (params) => api.get('/birthdays', { params }),
  getToday: () => api.get('/birthdays/today'),
  getUpcoming: (days) => api.get(`/birthdays/upcoming?days=${days || 30}`),
  create: (data) => api.post('/birthdays', data),
  update: (id, data) => api.put(`/birthdays/${id}`, data),
  delete: (id) => api.delete(`/birthdays/${id}`),
  markAsWished: (id) => api.patch(`/birthdays/${id}/wished`),
  importFromFriends: () => api.post('/birthdays/import-friends')
};

// Friends API
export const friendsAPI = {
  getAll: () => api.get('/friends'),
  add: (userId) => api.post(`/friends/add/${userId}`),
  remove: (userId) => api.delete(`/friends/${userId}`),
  getUpcomingBirthdays: (days) => api.get(`/friends/birthdays/upcoming?days=${days || 30}`)
};

export default api;
