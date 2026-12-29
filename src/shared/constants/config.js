export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'GreenLeaf Nursery',
  productsPerPage: parseInt(import.meta.env.VITE_PRODUCTS_PER_PAGE || '12', 10),
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID,
};

/** Footer icons. An icon is shown only when its address is set. */
export const SOCIAL_LINKS = {
  facebook: import.meta.env.VITE_FACEBOOK_URL,
  twitter: import.meta.env.VITE_TWITTER_URL,
  instagram: import.meta.env.VITE_INSTAGRAM_URL,
};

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
