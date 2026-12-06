export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'GreenLeaf Nursery',
  productsPerPage: parseInt(import.meta.env.VITE_PRODUCTS_PER_PAGE || '12', 10),
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID,
};

// Log API URL in development
if (import.meta.env.DEV) {
  console.log('🔗 API Base URL:', APP_CONFIG.apiBaseUrl);
}

export const CURRENCY = {
  code: 'INR',
  symbol: '₹',
  locale: 'en-IN',
};

export const TIMEZONE = 'Asia/Kolkata';

export const VALIDATION = {
  phoneRegex: /^[6-9]\d{9}$/,
  pinCodeRegex: /^\d{6}$/,
  emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  minPasswordLength: 6,
};

export const PAGINATION = {
  defaultPage: 1,
  defaultLimit: 12,
  maxLimit: 100,
};
