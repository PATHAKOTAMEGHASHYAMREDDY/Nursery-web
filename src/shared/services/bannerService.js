import axiosInstance from '../api/axios';

/**
 * Get active banners for homepage
 * @returns {Promise} Active banners list
 */
export const getActiveBanners = async () => {
  try {
    const response = await axiosInstance.get('/banners/active');
    return response;
  } catch (error) {
    throw error;
  }
};

export const bannerService = {
  getActiveBanners
};

export default bannerService;
