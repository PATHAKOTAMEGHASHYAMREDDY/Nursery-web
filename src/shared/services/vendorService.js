import axiosInstance from '../api/axios';

// ============================================================================
// CATEGORY MANAGEMENT
// ============================================================================

export const getVendorCategories = async () => {
  const response = await axiosInstance.get('/vendor/categories');
  return response; // axios interceptor already returns response.data
};

export const getVendorCategory = async (id) => {
  const response = await axiosInstance.get(`/vendor/categories/${id}`);
  return response; // axios interceptor already returns response.data
};

export const createCategory = async (data) => {
  // If data contains a file, send as FormData
  if (data instanceof FormData) {
    const response = await axiosInstance.post('/vendor/categories', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response; // axios interceptor already returns response.data
  }
  
  // Otherwise send as JSON
  const response = await axiosInstance.post('/vendor/categories', data);
  return response; // axios interceptor already returns response.data
};

export const updateCategory = async (id, data) => {
  // If data contains a file, send as FormData
  if (data instanceof FormData) {
    const response = await axiosInstance.put(`/vendor/categories/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response; // axios interceptor already returns response.data
  }
  
  // Otherwise send as JSON
  const response = await axiosInstance.put(`/vendor/categories/${id}`, data);
  return response; // axios interceptor already returns response.data
};

export const deleteCategory = async (id) => {
  const response = await axiosInstance.delete(`/vendor/categories/${id}`);
  return response; // axios interceptor already returns response.data
};

// ============================================================================
// PRODUCT MANAGEMENT
// ============================================================================

export const getVendorProducts = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.search) queryParams.append('search', params.search);
  if (params.category) queryParams.append('category', params.category);
  if (params.status) queryParams.append('status', params.status);

  const response = await axiosInstance.get(`/vendor/products?${queryParams.toString()}`);
  return response; // axios interceptor already returns response.data
};

export const getVendorProduct = async (id) => {
  const response = await axiosInstance.get(`/vendor/products/${id}`);
  return response; // axios interceptor already returns response.data
};

export const createProduct = async (data) => {
  // If data contains files, send as FormData
  if (data instanceof FormData) {
    const response = await axiosInstance.post('/vendor/products', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response; // axios interceptor already returns response.data
  }
  
  // Otherwise send as JSON
  const response = await axiosInstance.post('/vendor/products', data);
  return response; // axios interceptor already returns response.data
};

export const updateProduct = async (id, data) => {
  // If data contains files, send as FormData
  if (data instanceof FormData) {
    const response = await axiosInstance.put(`/vendor/products/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response; // axios interceptor already returns response.data
  }
  
  // Otherwise send as JSON
  const response = await axiosInstance.put(`/vendor/products/${id}`, data);
  return response; // axios interceptor already returns response.data
};

export const deleteProduct = async (id) => {
  const response = await axiosInstance.delete(`/vendor/products/${id}`);
  return response; // axios interceptor already returns response.data
};

// ============================================================================
// PRODUCT IMAGE MANAGEMENT
// ============================================================================

export const uploadProductImage = async (productId, file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await axiosInstance.post(`/vendor/products/${productId}/images`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response;
};

export const deleteProductImage = async (productId, imageId) => {
  const response = await axiosInstance.delete(`/vendor/products/${productId}/images/${imageId}`);
  return response;
};

// ============================================================================
// INVENTORY MANAGEMENT
// ============================================================================

export const getInventory = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.search) queryParams.append('search', params.search);
  if (params.low_stock) queryParams.append('low_stock', params.low_stock);

  const response = await axiosInstance.get(`/vendor/inventory?${queryParams.toString()}`);
  return response;
};

export const updateStock = async (productId, data) => {
  const response = await axiosInstance.put(`/vendor/inventory/${productId}`, data);
  return response;
};

export const bulkUpdateStock = async (updates) => {
  const response = await axiosInstance.post('/vendor/inventory/bulk-update', { updates });
  return response;
};

export const getLowStockAlerts = async () => {
  const response = await axiosInstance.get('/vendor/inventory/alerts');
  return response;
};

// ============================================================================
// ORDER MANAGEMENT
// ============================================================================

export const getVendorOrders = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.search) queryParams.append('search', params.search);
  if (params.status) queryParams.append('status', params.status);
  if (params.payment_status) queryParams.append('payment_status', params.payment_status);

  const response = await axiosInstance.get(`/vendor/orders?${queryParams.toString()}`);
  return response;
};

export const getVendorOrder = async (id) => {
  const response = await axiosInstance.get(`/vendor/orders/${id}`);
  return response;
};

export const updateOrderStatus = async (id, status, notes, expected_delivery_date) => {
  const response = await axiosInstance.put(`/vendor/orders/${id}/status`, { status, notes, expected_delivery_date });
  return response;
};

export const updateShippingInfo = async (id, data) => {
  const response = await axiosInstance.put(`/vendor/orders/${id}/shipping`, data);
  return response;
};

export const completeRefund = async (id, refund_notes) => {
  const response = await axiosInstance.put(`/vendor/orders/${id}/refund-complete`, { refund_notes });
  return response;
};

// ============================================================================
// DASHBOARD
// ============================================================================

export const getDashboardStats = async (period = 30) => {
  const response = await axiosInstance.get(`/vendor/dashboard/stats?period=${period}`);
  return response;
};

// ============================================================================
// COUPON MANAGEMENT
// ============================================================================

export const getVendorCoupons = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.status) queryParams.append('status', params.status);

  const response = await axiosInstance.get(`/vendor/coupons?${queryParams.toString()}`);
  return response;
};

export const getVendorCoupon = async (id) => {
  const response = await axiosInstance.get(`/vendor/coupons/${id}`);
  return response;
};

export const createCoupon = async (data) => {
  const response = await axiosInstance.post('/vendor/coupons', data);
  return response;
};

export const updateCoupon = async (id, data) => {
  const response = await axiosInstance.put(`/vendor/coupons/${id}`, data);
  return response;
};

export const deleteCoupon = async (id) => {
  const response = await axiosInstance.delete(`/vendor/coupons/${id}`);
  return response;
};

// ============================================================================
// REVIEW MANAGEMENT
// ============================================================================

export const getVendorReviews = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.product_id) queryParams.append('product_id', params.product_id);
  if (params.rating) queryParams.append('rating', params.rating);
  if (params.status) queryParams.append('status', params.status);

  const response = await axiosInstance.get(`/vendor/reviews?${queryParams.toString()}`);
  return response;
};

export const getVendorReviewStats = async () => {
  const response = await axiosInstance.get('/vendor/reviews/stats');
  return response;
};

export const approveReview = async (id) => {
  const response = await axiosInstance.put(`/vendor/reviews/${id}/approve`);
  return response;
};

export const toggleReviewVisibility = async (id, visible) => {
  const response = await axiosInstance.put(`/vendor/reviews/${id}/visibility`, { is_visible: visible });
  return response;
};

export const deleteVendorReview = async (id) => {
  const response = await axiosInstance.delete(`/vendor/reviews/${id}`);
  return response;
};

// ============================================================================
// PAYMENT MANAGEMENT
// ============================================================================

export const getPayments = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.status) queryParams.append('status', params.status);
  if (params.dateRange) queryParams.append('dateRange', params.dateRange);

  const response = await axiosInstance.get(`/vendor/payments?${queryParams.toString()}`);
  return response;
};

// ============================================================================
// CUSTOMER MANAGEMENT
// ============================================================================

export const getCustomers = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.search) queryParams.append('search', params.search);
  if (params.sortBy) queryParams.append('sortBy', params.sortBy);

  const response = await axiosInstance.get(`/vendor/customers?${queryParams.toString()}`);
  return response;
};

// ============================================================================
// CONTACT MESSAGES
// ============================================================================

export const getMessages = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.search) queryParams.append('search', params.search);
  if (params.status) queryParams.append('status', params.status);

  return axiosInstance.get(`/vendor/messages?${queryParams.toString()}`);
};

export const updateMessage = (id, is_resolved) => axiosInstance.put(`/vendor/messages/${id}`, { is_resolved });

export const deleteMessage = (id) => axiosInstance.delete(`/vendor/messages/${id}`);

// ============================================================================
// NOTIFICATION MANAGEMENT
// ============================================================================

export const getNotifications = async () => {
  const response = await axiosInstance.get('/vendor/notifications');
  return response;
};

export const markNotificationAsRead = async (id) => {
  const response = await axiosInstance.put(`/vendor/notifications/${id}/read`);
  return response;
};

export const markAllNotificationsAsRead = async () => {
  const response = await axiosInstance.put('/vendor/notifications/read-all');
  return response;
};

export const deleteNotification = async (id) => {
  const response = await axiosInstance.delete(`/vendor/notifications/${id}`);
  return response;
};

// ============================================================================
// EXPORT - Single unified export at the end
// ============================================================================

export const vendorService = {
  // Categories
  getVendorCategories,
  getVendorCategory,
  createCategory,
  updateCategory,
  deleteCategory,

  // Products
  getVendorProducts,
  getVendorProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  deleteProductImage,

  // Inventory
  getInventory,
  updateStock,
  bulkUpdateStock,
  getLowStockAlerts,

  // Orders
  getVendorOrders,
  getVendorOrder,
  updateOrderStatus,
  updateShippingInfo,
  completeRefund,

  // Dashboard
  getDashboardStats,

  // Coupons
  getVendorCoupons,
  getVendorCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,


  // Reviews
  getVendorReviews,
  getVendorReviewStats,
  approveReview,
  toggleReviewVisibility,
  deleteVendorReview,

  // Payments
  getPayments,

  // Customers
  getCustomers,
  // Notifications
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification
};




// Banner Management
/**
 * Get all banners
 * @returns {Promise<Object>} Banners list
 */
export const getBanners = async () => {
  try {
    const response = await axiosInstance.get('/vendor/banners');
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Create banner
 * @param {FormData} formData - Banner data with image
 * @returns {Promise<Object>} Created banner
 */
export const createBanner = async (formData) => {
  try {
    const response = await axiosInstance.post('/vendor/banners', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Update banner
 * @param {string} id - Banner ID
 * @param {FormData} formData - Updated banner data
 * @returns {Promise<Object>} Updated banner
 */
export const updateBanner = async (id, formData) => {
  try {
    const response = await axiosInstance.put(`/vendor/banners/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete banner
 * @param {string} id - Banner ID
 * @returns {Promise<Object>} Delete result
 */
export const deleteBanner = async (id) => {
  try {
    const response = await axiosInstance.delete(`/vendor/banners/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Toggle banner active status
 * @param {string} id - Banner ID
 * @returns {Promise<Object>} Updated banner
 */
export const toggleBanner = async (id) => {
  try {
    const response = await axiosInstance.patch(`/vendor/banners/${id}/toggle`);
    return response;
  } catch (error) {
    throw error;
  }
};
