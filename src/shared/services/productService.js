import axiosInstance from '../api/axios';

/**
 * Get all products with filters, pagination, and sorting
 * @param {Object} options - Query options
 * @param {number} options.page - Page number
 * @param {number} options.limit - Items per page
 * @param {string} options.search - Search query
 * @param {string} options.category - Category slug
 * @param {number} options.minPrice - Minimum price
 * @param {number} options.maxPrice - Maximum price
 * @param {number} options.minRating - Minimum rating
 * @param {string} options.sortBy - Sort field (price, name, createdAt, rating)
 * @param {string} options.sortOrder - Sort order (asc, desc)
 * @param {boolean} options.inStock - Filter by stock availability
 * @returns {Promise} Products response
 */
export const getProducts = async (options = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (options.page) params.append('page', options.page);
    if (options.limit) params.append('limit', options.limit);
    if (options.search) params.append('search', options.search);
    if (options.category) params.append('category', options.category);
    if (options.minPrice) params.append('minPrice', options.minPrice);
    if (options.maxPrice) params.append('maxPrice', options.maxPrice);
    if (options.minRating) params.append('minRating', options.minRating);
    if (options.sortBy) params.append('sortBy', options.sortBy);
    if (options.sortOrder) params.append('sortOrder', options.sortOrder);
    if (options.inStock) params.append('inStock', 'true');
    if (options.featured) params.append('featured', 'true');

    const response = await axiosInstance.get(`/products?${params.toString()}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get single product by slug
 * @param {string} slug - Product slug
 * @returns {Promise} Product details
 */
export const getProductBySlug = async (slug) => {
  try {
    const response = await axiosInstance.get(`/products/${slug}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get product by ID
 * @param {string} id - Product ID
 * @returns {Promise} Product details
 */
export const getProductById = async (id) => {
  try {
    const response = await axiosInstance.get(`/products/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get product reviews
 * @param {string} productId - Product ID
 * @param {Object} options - Pagination options
 * @returns {Promise} Reviews response
 */
export const getProductReviews = async (productId, options = {}) => {
  try {
    const params = new URLSearchParams();
    if (options.page) params.append('page', options.page);
    if (options.limit) params.append('limit', options.limit);

    const response = await axiosInstance.get(
      `/products/${productId}/reviews?${params.toString()}`
    );
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Search products
 * @param {string} query - Search query
 * @param {Object} filters - Additional filters
 * @returns {Promise} Search results
 */
export const searchProducts = async (query, filters = {}) => {
  try {
    return await getProducts({ search: query, ...filters });
  } catch (error) {
    throw error;
  }
};

/**
 * Get featured products
 * @param {number} limit - Number of products to fetch
 * @returns {Promise} Featured products
 */
export const getFeaturedProducts = async (limit = 8) => {
  try {
    const response = await axiosInstance.get(`/products?limit=${limit}&featured=true`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get related products
 * @param {string} productId - Product ID
 * @param {number} limit - Number of products
 * @returns {Promise} Related products
 */
export const getRelatedProducts = async (productId, limit = 4) => {
  try {
    const response = await axiosInstance.get(
      `/products/${productId}/related?limit=${limit}`
    );
    return response;
  } catch (error) {
    throw error;
  }
};

export const productService = {
  getProducts,
  getProductBySlug,
  getProductById,
  getProductReviews,
  searchProducts,
  getFeaturedProducts,
  getRelatedProducts
};
