import axios from 'axios';
import { APP_CONFIG } from '../constants/config';
import { getStorageItem, STORAGE_KEYS } from '../utils/storage';
import logger from '../utils/logger';

// A wrong password also answers 401, but that must not log anyone out
const LOGIN_PATHS = ['/auth/', '/vendor/auth/login', '/vendor/auth/change-password'];
const isLoginRequest = (config) => LOGIN_PATHS.some((path) => config?.url?.startsWith(path));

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
      
      // Short waits are retried. Long limits (login, OTP) are shown to the user at once.
      if (status === 429 && data?.retryAfter > 0 && data.retryAfter <= 5) {
        const retryAfter = data.retryAfter;
        const maxRetries = error.config._retryCount || 0;
        
        if (maxRetries < 2) {
          // Wait and retry
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          
          error.config._retryCount = maxRetries + 1;
          return axiosInstance(error.config);
        }
      }
      
      // Session expired or invalid: log out (only when this request used a session)
      if (status === 401 && error.config?.headers?.Authorization && !isLoginRequest(error.config)) {
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
      
      // Return formatted error
      return Promise.reject({
        status,
        message: data?.message || 'An error occurred',
        errors: data?.errors || null,
        data,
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
