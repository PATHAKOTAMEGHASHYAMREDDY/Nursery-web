import axiosInstance from '../api/axios';

/**
 * Get all states
 */
export const getStates = async () => {
  try {
    const response = await axiosInstance.get('/states');
    return response;
  } catch (error) {
    throw error;
  }
};
