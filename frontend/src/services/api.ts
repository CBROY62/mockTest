import axios from 'axios';
import { AuthResponse, Test, Attempt, User, LeaderboardEntry, ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Configure axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  // Password-based authentication
  studentSignup: (data: { name: string; mobile: string; email?: string; password: string; targetExam?: string }) =>
    api.post('/auth/student/signup', data),
  
  adminSignup: (data: { name: string; mobile: string; email: string; password: string; targetExam?: string }) =>
    api.post('/auth/admin/signup', data),
  
  loginWithPassword: (data: { mobile: string; password: string }) =>
    api.post('/auth/login/password', data),

  // OTP-based authentication
  sendSignupOTP: (data: { mobile: string; name: string; email?: string; targetExam?: string }) =>
    api.post('/auth/signup/send-otp', data),
  
  verifySignupOTP: (data: { mobile: string; otp: string }) =>
    api.post('/auth/signup/verify-otp', data),
  
  sendOTP: (mobile: string) =>
    api.post('/auth/send-otp', { mobile }),
  
  verifyOTP: (mobile: string, otp: string) =>
    api.post('/auth/verify-otp', { mobile, otp }),

  // Social login
  googleLogin: (data: { googleId: string; name: string; email: string; photo: string }) =>
    api.post('/auth/google', data),

  // Get current user
  getMe: () => api.get('/auth/me'),
  
  // Update profile
  updateProfile: (data: { name: string; email?: string; targetExam?: string }) =>
    api.put('/auth/profile', data),
  
  // Change password
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
  
  // Update notification settings
  updateNotificationSettings: (data: { notificationSettings: any }) =>
    api.put('/auth/notification-settings', data),
  
  // Delete account
  deleteAccount: (data: { password?: string }) =>
    api.delete('/auth/account', { data }),
};

// Tests API
export const testsAPI = {
  getAll: (params?: { examType?: string; subject?: string; level?: string; type?: string; search?: string; targetExam?: string }) =>
    api.get('/tests', { params }),
  
  getById: (id: string) => api.get(`/tests/${id}`),
  
  getQuestions: (testId: string) => api.get(`/tests/${testId}/questions`),

  getFilters: () => api.get('/tests/filters'),
};

// Attempts API
export const attemptsAPI = {
  create: (data: Partial<Attempt>) => api.post('/attempts', data),
  
  getByUser: () => api.get('/attempts/user'),
  
  getById: (id: string) => api.get(`/attempts/${id}`),
  
  submit: (id: string, answers: any[]) =>
    api.post(`/attempts/${id}/submit`, { answers }),
};

// Leaderboard API
export const leaderboardAPI = {
  getDaily: () => api.get('/leaderboard/daily'),
  
  getWeekly: () => api.get('/leaderboard/weekly'),
  
  getByTest: (testId: string, period?: 'all' | 'daily' | 'weekly') => 
    api.get(`/leaderboard/test/${testId}`, { params: { period } }),
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  
  getUsers: () => api.get('/admin/users'),
  
  updateUser: (id: string, data: Partial<User>) => api.put(`/admin/users/${id}`, data),
  
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  
  getTests: () => api.get('/admin/tests'),
  
  createTest: (data: Partial<Test>) => api.post('/admin/tests', data),
  
  createBulkTests: (data: { tests: Partial<Test>[] }) => api.post('/admin/tests/bulk', data),
  
  updateTest: (id: string, data: Partial<Test>) => api.put(`/admin/tests/${id}`, data),
  
  deleteTest: (id: string) => api.delete(`/admin/tests/${id}`),
  
  // Admin: Change user password
  changeUserPassword: (userId: string, data: { newPassword: string }) =>
    api.put(`/admin/users/${userId}/password`, data),
  
  getPayments: () => api.get('/admin/payments'),
  
  getQuestions: () => api.get('/admin/questions'),
  
  createQuestion: (data: any) => api.post('/admin/questions', data),
  
  updateQuestion: (id: string, data: any) => api.put(`/admin/questions/${id}`, data),
  
  deleteQuestion: (id: string) => api.delete(`/admin/questions/${id}`),
  
  bulkUploadQuestions: (data: { questions: any[] }) => api.post('/admin/questions/bulk', data),
};

// Target Exams API
export const targetExamsAPI = {
  getAll: () => api.get('/target-exams'),
  getById: (id: string) => api.get(`/target-exams/${id}`),
  create: (data: { name: string; description?: string }) => api.post('/target-exams', data),
  update: (id: string, data: { name?: string; description?: string; isActive?: boolean }) => 
    api.put(`/target-exams/${id}`, data),
  delete: (id: string) => api.delete(`/target-exams/${id}`),
};

// Payment API
export const paymentAPI = {
  createOrder: (data: { testId: string; amount: number }) =>
    api.post('/payments/create-order', data),
  
  verifyPayment: (data: { orderId: string; paymentId: string; signature: string }) =>
    api.post('/payments/verify', data),
};

export default api;