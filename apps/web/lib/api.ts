import axios, { type AxiosResponse } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

type ApiEnvelope<T> = { success: boolean; data: T; message?: string };

/** Unwrap `{ success, data }` from axios responses for React Query. */
export async function fetchApiData<T>(
  request: Promise<AxiosResponse<ApiEnvelope<T>>>
): Promise<T> {
  const { data } = await request;
  return data.data;
}

export function getDashboardPath(role?: string): string {
  switch (role) {
    case 'CANDIDATE':
      return '/candidate/dashboard';
    case 'RECRUITER':
      return '/recruiter/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function getSafeRedirectPath(redirect: string | null, role?: string): string {
  if (redirect && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect;
  }
  return getDashboardPath(role);
}

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach access token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);

        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ====== AUTH ======
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
};

// ====== JOBS ======
export const jobsAPI = {
  getAll: (params?: any) => api.get('/jobs', { params }),
  getById: (id: string) => api.get(`/jobs/${id}`),
  create: (data: any) => api.post('/jobs', data),
  update: (id: string, data: any) => api.put(`/jobs/${id}`, data),
  delete: (id: string) => api.delete(`/jobs/${id}`),
  getMyJobs: () => api.get('/jobs/recruiter/my-jobs'),
  getApplicants: (id: string) => api.get(`/jobs/${id}/applicants`),
};

// ====== CANDIDATES ======
export const candidateAPI = {
  getProfile: () => api.get('/candidates/profile'),
  updateProfile: (data: any) => api.put('/candidates/profile', data),
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/candidates/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteResume: () => api.delete('/candidates/resume'),
  addExperience: (data: any) => api.post('/candidates/experience', data),
  updateExperience: (id: string, data: any) => api.put(`/candidates/experience/${id}`, data),
  deleteExperience: (id: string) => api.delete(`/candidates/experience/${id}`),
  addEducation: (data: any) => api.post('/candidates/education', data),
  updateEducation: (id: string, data: any) => api.put(`/candidates/education/${id}`, data),
  deleteEducation: (id: string) => api.delete(`/candidates/education/${id}`),
};

// ====== RECRUITERS ======
export const recruiterAPI = {
  getProfile: () => api.get('/recruiters/profile'),
  updateProfile: (data: any) => api.put('/recruiters/profile', data),
};

// ====== APPLICATIONS ======
export const applicationAPI = {
  apply: (data: any) => api.post('/applications', data),
  getMyApplications: () => api.get('/applications/my-applications'),
  updateStatus: (id: string, status: string) => api.put(`/applications/${id}/status`, { status }),
  withdraw: (id: string) => api.put(`/applications/${id}/withdraw`),
};

// ====== ADMIN ======
export const adminAPI = {
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  toggleUserStatus: (id: string) => api.put(`/admin/users/${id}/status`),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getJobs: (params?: any) => api.get('/admin/jobs', { params }),
  deleteJob: (id: string) => api.delete(`/admin/jobs/${id}`),
  getStats: () => api.get('/admin/stats'),
};
