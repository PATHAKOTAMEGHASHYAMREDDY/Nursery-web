import axiosInstance from '../api/axios';

/**
 * Get user's cart
 * @returns {Promise} Cart with items
 */
export const getCart = async () => {
  try {
    const response = await axiosInstance.get('/customer/cart');
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Add item to cart
 * @param {Object} item - Item to add
 * @param {string} item.productId - Product ID
 * @param {string} item.variantId - Variant ID (optional)
 * @param {number} item.quantity - Quantity
 * @returns {Promise} Updated cart
 */
export const addToCart = async (item) => {
  try {
    const response = await axiosInstance.post('/customer/cart/items', item);
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Update cart item quantity
 * @param {string} itemId - Cart item ID
 * @param {number} quantity - New quantity
 * @returns {Promise} Updated cart
 */
export const updateCartItem = async (itemId, quantity) => {
  try {
    const response = await axiosInstance.patch(`/customer/cart/items/${itemId}`, { quantity });
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Remove item from cart
 * @param {string} itemId - Cart item ID
 * @returns {Promise} Updated cart
 */
export const removeFromCart = async (itemId) => {
  try {
    const response = await axiosInstance.delete(`/customer/cart/items/${itemId}`);
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Clear entire cart
 * @returns {Promise} Empty cart
 */
export const clearCart = async () => {
  try {
    const response = await axiosInstance.delete('/customer/cart');
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Apply coupon to cart
 * @param {string} couponCode - Coupon code
 * @returns {Promise} Updated cart with discount
 */
export const applyCoupon = async (couponCode) => {
  try {
    const response = await axiosInstance.post('/customer/cart/coupon', { code: couponCode });
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

/**
 * Remove coupon from cart
 * @returns {Promise} Updated cart without discount
 */
export const removeCoupon = async () => {
  try {
    const response = await axiosInstance.delete('/customer/cart/coupon');
    return response.data || response;
  } catch (error) {
    throw error;
  }
};

export const cartService = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon
};
