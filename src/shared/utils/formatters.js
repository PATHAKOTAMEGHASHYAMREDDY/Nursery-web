import { CURRENCY, TIMEZONE } from '../constants/config';

/**
 * Format price in INR
 */
export const formatPrice = (amount) => {
  if (amount === null || amount === undefined) return '';
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format currency (alias for formatPrice)
 */
export const formatCurrency = formatPrice;

/**
 * Format date to IST
 */
export const formatDate = (date, options = {}) => {
  if (!date) return '';
  const defaultOptions = {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  };
  return new Date(date).toLocaleString('en-IN', defaultOptions);
};

/**
 * The date in India as YYYY-MM-DD, the format a date input needs
 */
export const toDateInputValue = (date) =>
  date ? new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date(date)) : '';

/**
 * Format date with time
 */
export const formatDateTime = (date) => {
  return formatDate(date, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
};

/**
 * Format weight
 */
export const formatWeight = (weightKg) => {
  const weight = Number(weightKg);
  if (!weight) return '';
  if (weight < 1) {
    return `${(weight * 1000).toFixed(0)} g`;
  }
  return `${Number(weight.toFixed(2))} kg`;
};

/**
 * Truncate text
 */
export const truncate = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

/**
 * Format discount percentage
 */
export const calculateDiscountPercentage = (mrp, salePrice) => {
  if (!mrp || !salePrice || mrp <= salePrice) return 0;
  return Math.round(((mrp - salePrice) / mrp) * 100);
};

/**
 * Format order number
 */
export const formatOrderNumber = (orderNumber) => {
  if (!orderNumber) return '';
  return orderNumber;
};

/**
 * Format relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return '';
  const now = new Date();
  const then = new Date(date);
  const diffInSeconds = Math.floor((now - then) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return formatDate(date);
};
