import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========== AUTH ==========
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// ========== PUBLIC JOBS ==========
export const publicJobAPI = {
  getAllJobs: () => api.get('/jobs/public'),
  searchJobs: (keyword) => api.get(`/jobs/public/search?keyword=${keyword}`),
  getJobById: (id) => api.get(`/jobs/public/${id}`),
};

// ========== USER ==========
export const userAPI = {
  // Apply - no body needed anymore
  applyForJob: (jobId) => api.post(`/user/jobs/${jobId}/apply`),
  getMyApplications: () => api.get('/user/applications'),

  // Profile
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),

  // Resume - stored in DB
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/user/profile/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadResume: () =>
    `${API_BASE_URL}/user/profile/resume/download`,

  deleteResume: () => api.delete('/user/profile/resume'),
};

// ========== COMPANY ==========
export const companyAPI = {
  createJob: (data) => api.post('/company/jobs', data),
  getMyJobs: () => api.get('/company/jobs'),
  updateJob: (id, data) => api.put(`/company/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/company/jobs/${id}`),
  getJobApplicants: (jobId) => api.get(`/company/jobs/${jobId}/applicants`),
  updateApplicationStatus: (appId, status) =>
    api.patch(`/company/applications/${appId}/status?status=${status}`),
  // View applicant resume
  getApplicantResumeUrl: (userId) =>
    `${API_BASE_URL}/user/profile/resume/download/${userId}`,
};

// ========== ADMIN ==========
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAllUsers: () => api.get('/admin/users'),
  getAllCompanies: () => api.get('/admin/companies'),
  getAllJobs: () => api.get('/admin/jobs'),
  getAllApplications: () => api.get('/admin/applications'),
  deleteJob: (id) => api.delete(`/admin/jobs/${id}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};

export default api;
