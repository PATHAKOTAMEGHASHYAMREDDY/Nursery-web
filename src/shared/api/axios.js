import axios from 'axios';
import { APP_CONFIG } from '../constants/config';
import { getStorageItem, STORAGE_KEYS } from '../utils/storage';
import logger from '../utils/logger';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Log request in development (without sensitive data)
    if (import.meta.env.DEV) {
      logger.logApiRequest(
        config.method?.toUpperCase(), 
        config.url,
        config.data ? logger.redactSensitive(config.data) : null
      );
    }
    
    // Add auth token if available
    const token = getStorageItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Log response in development (without sensitive data)
    if (import.meta.env.DEV) {
      logger.logApiResponse(
        response.config.method?.toUpperCase(), 
        response.config.url, 
        response.status,
        response.data ? logger.redactSensitive(response.data) : null
      );
    }
    
    // Return data directly if it has success property
    if (response.data && response.data.success !== undefined) {
      return response.data;
    }
    return response;
  },
  async (error) => {
    // Log error (without sensitive data)
    logger.logApiError(
      error.config?.method?.toUpperCase(), 
      error.config?.url, 
      error.response || { message: error.message }
    );
    
    // Handle different error types
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;
      
      // Handle rate limiting (429) with retry
      if (status === 429) {
        const retryAfter = data?.retryAfter || 2;
        const maxRetries = error.config._retryCount || 0;
        
        if (maxRetries < 2) {
          console.log(`⏳ Rate limited. Retrying after ${retryAfter}s...`);
          
          // Wait and retry
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          
          error.config._retryCount = maxRetries + 1;
          return axiosInstance(error.config);
        }
      }
      
      // Handle unauthorized (token expired or invalid)
      if (status === 401) {
        // Clear auth data
        // We'll implement logout in AuthContext
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
      
      // Return formatted error
      return Promise.reject({
        status,
        message: data?.message || 'An error occurred',
        errors: data?.errors || null,
      });
    } else if (error.request) {
      // Request made but no response
      return Promise.reject({
        message: 'Network error. Please check your internet connection.',
      });
    } else {
      // Something else happened
      return Promise.reject({
        message: error.message || 'An unexpected error occurred',
      });
    }
  }
);

export default axiosInstance;
