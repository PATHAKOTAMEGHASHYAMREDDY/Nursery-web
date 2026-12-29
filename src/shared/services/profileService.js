import axiosInstance from '../api/axios';
import { setStorageItem, STORAGE_KEYS } from '../utils/storage';

/**
 * Get user profile
 * @returns {Promise} User profile
 */
export const getProfile = async () => {
  const response = await axiosInstance.get('/profile');
  return response; // Interceptor handles unwrapping
};

/**
 * Update user profile
 * @param {Object} data - Profile data
 * @returns {Promise} Updated profile
 */
export const updateProfile = async (data) => {
  const response = await axiosInstance.put('/profile', data);
  return response; // Interceptor handles unwrapping
};

/**
 * Change password
 * @param {Object} data - Password change data (current_password, new_password)
 * @returns {Promise} Success response
 */
export const changePassword = async (data) => {
  const response = await axiosInstance.post('/profile/change-password', data);
  // Older logins stop working after this, so keep the new one for this device
  if (response.token) setStorageItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
  return response; // Interceptor handles unwrapping
};

/**
 * Get user statistics
 * @returns {Promise} User stats
 */
export const getStats = async () => {
  const response = await axiosInstance.get('/profile/stats');
  return response; // Return response directly (interceptor already unwraps .data)
};

export const profileService = {
  getProfile,
  updateProfile,
  changePassword,
  getStats
};
