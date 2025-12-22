import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://fish-farm-backend.onrender.com/api'
  : 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (email: string, password: string) => {
    const response = await api.post('/auth/register', { email, password });
    return response.data;
  }
};

// Upload API
export const uploadAPI = {
  uploadWaterData: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/upload/water-data', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  
  getHistory: async () => {
    const response = await api.get('/upload/history');
    return response.data;
  }
};

// ML API
export const mlAPI = {
  predictGrowth: async (params: {
    temperature: number;
    dissolvedOxygen: number;
    ph: number;
    ammonia: number;
    fishAge: number;
    currentWeight: number;
  }) => {
    const response = await api.post('/ml/predict-growth', params);
    return response.data;
  },
  
  getOptimalConditions: async () => {
    const response = await api.get('/ml/optimal-conditions');
    return response.data;
  },
  
  getFeedingRecommendations: async (params: {
    fishWeight: number;
    fishCount: number;
    temperature: number;
    growthRate: number;
  }) => {
    const response = await api.post('/ml/feeding-recommendations', params);
    return response.data;
  },
  
  analyzeUserData: async (userId: string) => {
    const response = await api.post('/ml/analyze-user-data', { userId });
    return response.data;
  }
};

// Admin API
export const adminAPI = {
  createFarm: async (farmData: any) => {
    const response = await api.post('/admin/farms', farmData);
    return response.data;
  },
  
  getFarms: async () => {
    const response = await api.get('/admin/farms');
    return response.data;
  },
  
  getFarm: async (farmId: string) => {
    const response = await api.get(`/admin/farms/${farmId}`);
    return response.data;
  },
  
  registerUser: async (userData: any) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },
  
  getUsers: async (farmId: string) => {
    const response = await api.get(`/admin/users/${farmId}`);
    return response.data;
  },
  
  getAllUsers: async () => {
    const response = await api.get('/admin/all-users');
    return response.data;
  },
  
  deleteUser: async (userId: string) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  }
};

// Farmer API
export const farmerAPI = {
  saveFishData: async (fishData: any) => {
    const response = await api.post('/farmer/fish-data', fishData);
    return response.data;
  },
  
  getFishData: async (userId: string) => {
    const response = await api.get(`/farmer/fish-data/${userId}`);
    return response.data;
  }
};

// Report API
export const reportAPI = {
  generateReport: async (userId: string) => {
    const response = await api.post('/reports/generate-pdf', { userId });
    return response.data;
  },
  
  downloadPDF: async (userId: string) => {
    const response = await api.get(`/reports/download-pdf/${userId}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

export default api;