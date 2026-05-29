import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT Token into headers
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Graceful Response Interceptor for global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If Variant B 403 Forbidden is returned, we bubble it up clearly!
    if (error.response?.status === 403) {
      console.warn('[Learnova Security] Access Denied:', error.response.data?.message);
    }
    return Promise.reject(error);
  }
);

// Endpoints definitions
export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const classesApi = {
  getAll: () => api.get('/classes'),
  getById: (id: string) => api.get(`/classes/${id}`),
  create: (data: any) => api.post('/classes', data),
  joinCheck: (id: string) => api.get(`/classes/${id}/join-check`),
  getMaterials: (classId: string) => api.get(`/classes/${classId}/materials`),
  uploadMaterial: (classId: string, formData: FormData) => 
    api.post(`/classes/${classId}/materials`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getStudents: (classId: string) => api.get(`/classes/${classId}/students`),
  addStudent: (classId: string, email: string) => api.post(`/classes/${classId}/students`, { email }),
  removeStudent: (classId: string, studentId: string) => api.delete(`/classes/${classId}/students/${studentId}`),
};

export const paymentsApi = {
  getPlans: () => api.get('/payments/plans'),
  purchase: (planId: string) => api.post('/payments/purchase', { planId }),
};

export const aiApi = {
  generateTest: (data: any) => api.post('/ai/tests/generate', data),
  getPendingTests: () => api.get('/ai/tests/pending'),
  approveTest: (id: string, questionsJson?: string) => api.put(`/ai/tests/${id}/approve`, { questionsJson }),
  getClassTests: (classId: string) => api.get(`/ai/tests/class/${classId}`),
  submitTest: (id: string, score: number, answersJson: string) => api.post(`/ai/tests/${id}/submit`, { score, answersJson }),
  checkHomework: (data: any) => api.post('/ai/homework/check', data),
  overrideGrade: (resultId: string, newScore: number, newFeedback: string) => api.put(`/ai/homework/${resultId}/override`, { newScore, newFeedback }),
};

export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  approveTeacher: (id: string) => api.put(`/admin/teachers/${id}/approve`),
  toggleUserStatus: (id: string) => api.put(`/admin/users/${id}/toggle-status`),
  updatePlanPrice: (id: string, price: number) => api.put(`/admin/plans/${id}`, { price }),
  getRevenueReport: () => api.get('/admin/revenue-report'),
};

export default api;
