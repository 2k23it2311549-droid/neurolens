import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`; // Note: Backend middleware expects "Bearer <token>"
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (userData) => api.post('/auth/login', userData),
    getMe: () => api.get('/users/me'),
};

export const emotionAPI = {
    saveFace: (formData) => api.post('/emotion/save', formData, {
        headers: { "Content-Type": undefined }
    }),
    saveVoice: (formData) => api.post('/emotion/voice', formData, {
        headers: { "Content-Type": undefined }
    }),
    saveText: (data) => api.post('/emotion/text', data),
    saveManual: (data) => api.post('/emotion/manual', data),
    getHistory: () => api.get('/emotion/history'),
    getRisk: () => api.get('/emotion/risk'),
};

export const chatAPI = {
    send: (message, history) => api.post('/chat', { message, history }),
};

export const userAPI = {
    getPatients: () => api.get('/user/patients'),
};

export const recommendationAPI = {
    send: (data) => api.post('/recommendation', data),
    getMyRecommendations: () => api.get('/recommendation/mine'),
};

// Direct AI Service calls (FastAPI at port 8000)
const aiService = axios.create({
    baseURL: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000',
});

export const aiAPI = {
    detectEmotion: (formData) => aiService.post('/detect-face', formData),
    detectVoice: (formData) => aiService.post('/detect-voice', formData),
    generateReport: (data) => aiService.post('/generate-report', data),
};

export const reportAPI = {
    saveReport: (data) => api.post('/reports/save', data),
    getReports: () => api.get('/reports')
};

export default api;
