import { VALIDATION } from '../constants/config';

/**
 * Validate email
 */
export const isValidEmail = (email) => {
  if (!email) return false;
  return VALIDATION.emailRegex.test(email);
};

/**
 * Validate phone number (Indian)
 */
export const isValidPhone = (phone) => {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  return VALIDATION.phoneRegex.test(cleaned);
};

/**
 * Validate PIN code (Indian)
 */
export const isValidPinCode = (pinCode) => {
  if (!pinCode) return false;
  return VALIDATION.pinCodeRegex.test(pinCode);
};

/**
 * Validate password
 */
export const isValidPassword = (password) => {
  if (!password) return false;
  return password.length >= VALIDATION.minPasswordLength;
};

/**
 * Validate required field
 */
export const isRequired = (value) => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
};

/**
 * Validate min length
 */
export const hasMinLength = (value, minLength) => {
  if (!value) return false;
  return value.toString().length >= minLength;
};

/**
 * Validate max length
 */
export const hasMaxLength = (value, maxLength) => {
  if (!value) return true;
  return value.toString().length <= maxLength;
};

/**
 * Validate positive number
 */
export const isPositiveNumber = (value) => {
  const num = parseFloat(value);
  return !isNaN(num) && num > 0;
};

/**
 * Validate URL
 */
export const isValidUrl = (url) => {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Form validator helper
 */
export const validateForm = (data, rules) => {
  const errors = {};
  
  for (const field in rules) {
    const value = data[field];
    const fieldRules = rules[field];
    
    for (const rule of fieldRules) {
      const { type, message, ...params } = rule;
      
      switch (type) {
        case 'required':
          if (!isRequired(value)) {
            errors[field] = message || `${field} is required`;
          }
          break;
        
        case 'email':
          if (value && !isValidEmail(value)) {
            errors[field] = message || 'Invalid email address';
          }
          break;
        
        case 'phone':
          if (value && !isValidPhone(value)) {
            errors[field] = message || 'Invalid phone number';
          }
          break;
        
        case 'pinCode':
          if (value && !isValidPinCode(value)) {
            errors[field] = message || 'Invalid PIN code';
          }
          break;
        
        case 'password':
          if (value && !isValidPassword(value)) {
            errors[field] = message || `Password must be at least ${VALIDATION.minPasswordLength} characters`;
          }
          break;
        
        case 'minLength':
          if (value && !hasMinLength(value, params.length)) {
            errors[field] = message || `Minimum ${params.length} characters required`;
          }
          break;
        
        case 'maxLength':
          if (value && !hasMaxLength(value, params.length)) {
            errors[field] = message || `Maximum ${params.length} characters allowed`;
          }
          break;
        
        case 'match':
          if (value !== data[params.field]) {
            errors[field] = message || `${field} does not match`;
          }
          break;
        
        default:
          break;
      }
      
      // Stop at first error for this field
      if (errors[field]) break;
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
