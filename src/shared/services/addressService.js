import axiosInstance from '../api/axios';

/**
 * Get all addresses for the user
 * @returns {Promise} Addresses list
 */
export const getAddresses = async () => {
  try {
    const response = await axiosInstance.get('/addresses');
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Get single address by ID
 * @param {string} id - Address ID
 * @returns {Promise} Address details
 */
export const getAddressById = async (id) => {
  try {
    const response = await axiosInstance.get(`/addresses/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new address
 * @param {Object} data - Address data
 * @returns {Promise} Created address
 */
export const createAddress = async (data) => {
  try {
    const response = await axiosInstance.post('/addresses', data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Update existing address
 * @param {string} id - Address ID
 * @param {Object} data - Updated address data
 * @returns {Promise} Updated address
 */
export const updateAddress = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/addresses/${id}`, data);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete address
 * @param {string} id - Address ID
 * @returns {Promise} Success response
 */
export const deleteAddress = async (id) => {
  try {
    const response = await axiosInstance.delete(`/addresses/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

/**
 * Set address as default
 * @param {string} id - Address ID
 * @returns {Promise} Updated address
 */
export const setDefaultAddress = async (id) => {
  try {
    const response = await axiosInstance.patch(`/addresses/${id}/default`);
    return response;
  } catch (error) {
    throw error;
  }
};

export const addressService = {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};
