import axiosInstance from '../api/axios';

/**
 * Get all categories
 * @param {Object} options - Query options
 * @returns {Promise} Categories list
 */
export const getCategories = async (options = {}) => {
  try {
    const params = new URLSearchParams();
    if (options.includeCount) params.append('includeCount', 'true');

    const response = await axiosInstance.get(`/categories?${params.toString()}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get category by slug
 * @param {string} slug - Category slug
 * @returns {Promise} Category details
 */
export const getCategoryBySlug = async (slug) => {
  try {
    const response = await axiosInstance.get(`/categories/${slug}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get category by ID
 * @param {string} id - Category ID
 * @returns {Promise} Category details
 */
export const getCategoryById = async (id) => {
  try {
    const response = await axiosInstance.get(`/categories/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get products for a specific category
 * @param {string} categorySlug - Category slug
 * @param {Object} options - Filter and pagination options
 * @returns {Promise} Products in category
 */
export const getCategoryProducts = async (categorySlug, options = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (options.page) params.append('page', options.page);
    if (options.limit) params.append('limit', options.limit);
    if (options.sortBy) params.append('sortBy', options.sortBy);
    if (options.sortOrder) params.append('sortOrder', options.sortOrder);
    if (options.minPrice) params.append('minPrice', options.minPrice);
    if (options.maxPrice) params.append('maxPrice', options.maxPrice);

    const response = await axiosInstance.get(
      `/categories/${categorySlug}/products?${params.toString()}`
    );
    return response;
  } catch (error) {
    throw error;
  }
};

export const categoryService = {
  getCategories,
  getCategoryBySlug,
  getCategoryById,
  getCategoryProducts
};
