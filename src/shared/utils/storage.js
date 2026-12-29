/**
 * Local storage utilities with error handling
 */

const STORAGE_PREFIX = 'nursery_';

/**
 * Get item from local storage
 */
export const getStorageItem = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    
    // Handle null, undefined, empty string, or the string "undefined"
    if (!item || item === 'undefined' || item === 'null') {
      return defaultValue;
    }
    
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error reading from localStorage: ${key}`, error);
    // Clean up corrupted data
    removeStorageItem(key);
    return defaultValue;
  }
};

/**
 * Set item in local storage
 */
export const setStorageItem = (key, value) => {
  try {
    // Don't store undefined or null values
    if (value === undefined || value === null) {
      removeStorageItem(key);
      return true;
    }
    
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing to localStorage: ${key}`, error);
    return false;
  }
};

/**
 * Remove item from local storage
 */
export const removeStorageItem = (key) => {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key);
    return true;
  } catch (error) {
    console.error(`Error removing from localStorage: ${key}`, error);
    return false;
  }
};

/**
 * Clear all items with prefix
 */
export const clearStorage = () => {
  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
    return true;
  } catch (error) {
    console.error('Error clearing localStorage', error);
    return false;
  }
};

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER: 'user',
  CART: 'cart',
  WISHLIST: 'wishlist',
  RECENT_SEARCHES: 'recent_searches',
  THEME: 'theme',
};
