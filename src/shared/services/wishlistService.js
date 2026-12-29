import axiosInstance from '../api/axios';

/**
 * Get user's wishlist
 * @returns {Promise} Wishlist with items
 */
export const getWishlist = async () => {
  try {
    const response = await axiosInstance.get('/customer/wishlist');
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Add product to wishlist
 * @param {string} productId - Product ID
 * @returns {Promise} Updated wishlist
 */
export const addToWishlist = async (productId) => {
  try {
    const response = await axiosInstance.post('/customer/wishlist', { productId });
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Remove product from wishlist
 * @param {string} productId - Product ID
 * @returns {Promise} Updated wishlist
 */
export const removeFromWishlist = async (productId) => {
  try {
    const response = await axiosInstance.delete(`/customer/wishlist/${productId}`);
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Check if product is in wishlist
 * @param {string} productId - Product ID
 * @returns {Promise} Boolean result
 */
export const isInWishlist = async (productId) => {
  try {
    const response = await axiosInstance.get(`/customer/wishlist/check/${productId}`);
    return response.data?.isInWishlist || false;
  } catch (error) {
    return false;
  }
};

/**
 * Clear entire wishlist
 * @returns {Promise} Empty wishlist
 */
export const clearWishlist = async () => {
  try {
    const response = await axiosInstance.delete('/customer/wishlist');
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

export const wishlistService = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
  clearWishlist
};
