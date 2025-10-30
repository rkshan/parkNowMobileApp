import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API Base URL - change this based on your environment
const getBaseURL = () => {
  if (__DEV__) {
    // For Android emulator, use 10.0.2.2
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:3000/api';
    }
    // For iOS simulator or web
    return 'http://localhost:3000/api';
  }
  return 'https://your-production-api.com/api';
};

const API_BASE_URL = getBaseURL();

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to requests
apiClient.interceptors.request.use(
  async (config: any) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
      // Navigate to login screen
      // You can use navigation here or emit an event
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: async (data: { name: string; email: string; password: string }) => {
    console.log('🔵 Signup API called with:', { email: data.email, name: data.name });
    console.log('🔵 API Base URL:', API_BASE_URL);
    const response = await apiClient.post('/auth/signup', data);
    console.log('✅ Signup response:', response.data);
    return response.data;
  },

  login: async (data: { email: string; password: string }) => {
    console.log('🔵 Login API called with:', { email: data.email });
    console.log('🔵 API Base URL:', API_BASE_URL);
    const response = await apiClient.post('/auth/login', data);
    console.log('✅ Login response:', response.data);
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  verifyToken: async () => {
    const response = await apiClient.get('/auth/verify');
    return response.data;
  },
};

// Spots API
export const spotsAPI = {
  getSpots: async (params?: {
    lat?: number;
    lng?: number;
    radius_km?: number;
    available?: boolean;
    spot_type?: string;
    limit?: number;
  }) => {
    const response = await apiClient.get('/spots', { params });
    return response.data;
  },

  getSpotById: async (id: number) => {
    const response = await apiClient.get(`/spots/${id}`);
    return response.data;
  },

  createSpot: async (spotData: {
    title: string;
    description?: string;
    latitude: number;
    longitude: number;
    price_per_hour: number;
    address?: string;
    spot_type?: 'street' | 'garage' | 'lot' | 'private';
  }) => {
    const response = await apiClient.post('/spots', spotData);
    return response.data;
  },

  updateSpot: async (id: number, updates: any) => {
    const response = await apiClient.put(`/spots/${id}`, updates);
    return response.data;
  },

  deleteSpot: async (id: number) => {
    const response = await apiClient.delete(`/spots/${id}`);
    return response.data;
  },
};

// Reservations API
export const reservationsAPI = {
  createReservation: async (data: {
    spot_id: number;
    start_at: string;
    end_at: string;
  }) => {
    const response = await apiClient.post('/reservations', data);
    return response.data;
  },

  getMyReservations: async () => {
    const response = await apiClient.get('/reservations');
    return response.data;
  },

  getAllReservations: async () => {
    const response = await apiClient.get('/reservations/all');
    return response.data;
  },

  cancelReservation: async (id: number) => {
    const response = await apiClient.post(`/reservations/${id}/cancel`);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getMe: async () => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },
};

export default apiClient;
