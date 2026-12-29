import axiosInstance from '../api/axios';

/**
 * Get all orders for the user
 * @param {Object} options - Pagination and filter options
 * @returns {Promise} Orders list
 */
export const getOrders = async (options = {}) => {
  const params = new URLSearchParams();
  if (options.page) params.append('page', options.page);
  if (options.limit) params.append('limit', options.limit);
  if (options.status) params.append('status', options.status);

  const response = await axiosInstance.get(`/orders?${params.toString()}`);
  return response; // axios interceptor already unwraps response.data
};

/**
 * Get single order by ID
 * @param {string} id - Order ID
 * @returns {Promise} Order details
 */
export const getOrderById = async (id) => {
  const response = await axiosInstance.get(`/orders/${id}`);
  return response; // axios interceptor already unwraps response.data
};

/**
 * Cancel order
 * @param {string} id - Order ID
 * @param {string} reason - Cancellation reason
 * @returns {Promise} Updated order
 */
export const cancelOrder = async (id, reason) => {
  const response = await axiosInstance.post(`/orders/${id}/cancel`, { reason });
  return response; // axios interceptor already unwraps response.data
};

/**
 * Track order by order number and email (public)
 * @param {string} orderNumber - Order number
 * @param {string} email - Customer email
 * @returns {Promise} Order tracking details
 */
export const trackOrder = async (orderNumber, email) => {
  const response = await axiosInstance.post('/orders/track', { 
    order_number: orderNumber,
    email 
  });
  return response;
};

export const orderService = {
  getOrders,
  getOrderById,
  cancelOrder,
  trackOrder
};
