import axiosInstance from '../api/axios';

// ============================================================================
// PUBLIC REVIEW METHODS
// ============================================================================

export const getProductReviews = async (productId, params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);

  const response = await axiosInstance.get(`/reviews/product/${productId}?${queryParams.toString()}`);
  return response; // axios interceptor already returns response.data
};

// ============================================================================
// CUSTOMER REVIEW METHODS (authenticated)
// ============================================================================

export const canReviewProduct = async (productId) => {
  const response = await axiosInstance.get(`/reviews/can-review/${productId}`);
  return response; // axios interceptor already returns response.data
};

export const submitReview = async (data) => {
  const response = await axiosInstance.post('/reviews', data);
  return response; // axios interceptor already returns response.data
};

export const getMyReviews = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);

  const response = await axiosInstance.get(`/reviews/my-reviews?${queryParams.toString()}`);
  return response; // axios interceptor already returns response.data
};

export const updateReview = async (id, data) => {
  const response = await axiosInstance.put(`/reviews/${id}`, data);
  return response; // axios interceptor already returns response.data
};

export const deleteReview = async (id) => {
  const response = await axiosInstance.delete(`/reviews/${id}`);
  return response; // axios interceptor already returns response.data
};

// ============================================================================
// VENDOR REVIEW METHODS
// ============================================================================

export const getVendorReviews = async (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.status) queryParams.append('status', params.status);
  if (params.rating) queryParams.append('rating', params.rating);
  if (params.product) queryParams.append('product', params.product);

  const response = await axiosInstance.get(`/vendor/reviews?${queryParams.toString()}`);
  return response; // axios interceptor already returns response.data
};

export const getReviewStats = async () => {
  const response = await axiosInstance.get('/vendor/reviews/stats');
  return response; // axios interceptor already returns response.data
};

export const approveReview = async (id) => {
  const response = await axiosInstance.put(`/vendor/reviews/${id}/approve`);
  return response; // axios interceptor already returns response.data
};

export const updateReviewVisibility = async (id, isVisible) => {
  const response = await axiosInstance.put(`/vendor/reviews/${id}/visibility`, { is_visible: isVisible });
  return response; // axios interceptor already returns response.data
};

export const deleteVendorReview = async (id) => {
  const response = await axiosInstance.delete(`/vendor/reviews/${id}`);
  return response; // axios interceptor already returns response.data
};

export const reviewService = {
  // Public
  getProductReviews,
  
  // Customer
  canReviewProduct,
  submitReview,
  getMyReviews,
  updateReview,
  deleteReview,
  
  // Vendor
  getVendorReviews,
  getReviewStats,
  approveReview,
  updateReviewVisibility,
  deleteVendorReview
};

export default reviewService;
