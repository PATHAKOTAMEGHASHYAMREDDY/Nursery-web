import axiosInstance from '../api/axios';

/**
 * Initiate checkout session
 * @param {Object} data - Checkout data
 * @returns {Promise} Checkout session
 */
export const initiateCheckout = async (data) => {
  try {
    const response = await axiosInstance.post('/checkout/initiate', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Calculate shipping cost
 * @param {string} addressId - Shipping address ID
 * @returns {Promise} Shipping cost
 */
export const calculateShipping = async (addressId) => {
  try {
    const response = await axiosInstance.post('/checkout/shipping', { addressId });
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Calculate order total
 * @param {Object} data - Order data (cartId, addressId, couponCode)
 * @returns {Promise} Total calculation
 */
export const calculateTotal = async (data) => {
  try {
    const response = await axiosInstance.post('/checkout/calculate', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Create Razorpay order
 * @param {Object} data - Order data
 * @returns {Promise} Razorpay order
 */
export const createRazorpayOrder = async (data) => {
  try {
    const response = await axiosInstance.post('/checkout/razorpay/create', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Verify Razorpay payment
 * @param {Object} paymentData - Payment verification data
 * @returns {Promise} Verification result
 */
export const verifyPayment = async (paymentData) => {
  try {
    const response = await axiosInstance.post('/checkout/razorpay/verify', paymentData);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Place order after successful payment
 * @param {Object} data - Complete order data
 * @returns {Promise} Created order
 */
export const placeOrder = async (data) => {
  try {
    const response = await axiosInstance.post('/checkout/place-order', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Validate checkout data
 * @param {Object} data - Checkout data to validate
 * @returns {Promise} Validation result
 */
export const validateCheckout = async (data) => {
  try {
    const response = await axiosInstance.post('/checkout/validate', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get shipping rate based on state
 * @param {Object} data - { state_name }
 * @returns {Promise} Shipping rate data
 */
export const getShippingRate = async (data) => {
  try {
    const response = await axiosInstance.post('/checkout/shipping-rate', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get available shipping states
 * @returns {Promise} List of available states
 */
export const getAvailableStates = async () => {
  try {
    const response = await axiosInstance.get('/checkout/available-states');
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Validate coupon code
 * @param {string} couponCode - Coupon code to validate
 * @returns {Promise} Validation result with coupon details
 */
export const validateCoupon = async (couponCode) => {
  try {
    const response = await axiosInstance.post('/checkout/validate-coupon', { couponCode });
    return response;
  } catch (error) {
    throw error;
  }
};

export const checkoutService = {
  initiateCheckout,
  calculateShipping,
  calculateTotal,
  createRazorpayOrder,
  verifyPayment,
  placeOrder,
  validateCheckout,
  getShippingRate,
  getAvailableStates,
  validateCoupon
};
