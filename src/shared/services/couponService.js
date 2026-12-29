import axiosInstance from '../api/axios';

/**
 * Get all active coupons
 * @returns {Promise} Active coupons list
 */
export const getActiveCoupons = async () => {
  try {
    const response = await axiosInstance.get('/coupons/active');
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Validate and apply coupon
 * @param {Object} data - { code, orderAmount }
 * @returns {Promise} Coupon validation result with discount
 */
export const validateCoupon = async (data) => {
  try {
    const response = await axiosInstance.post('/coupons/validate', data);
    return response;
  } catch (error) {
    throw error;
  }
};

export const couponService = {
  getActiveCoupons,
  validateCoupon
};

export default couponService;
