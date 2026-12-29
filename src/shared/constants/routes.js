// Customer Routes
export const CUSTOMER_ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  CATEGORY: '/category/:slug',
  PRODUCT: '/product/:slug',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_SUCCESS: '/order-success',
  PAYMENT_FAILED: '/payment-failed',
  
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  
  // Account
  MY_ACCOUNT: '/account',
  PROFILE: '/account/profile',
  ADDRESSES: '/account/addresses',
  ORDERS: '/account/orders',
  ORDER_DETAILS: '/account/orders/:id',
  
  // Tracking
  TRACK_ORDER: '/track-order',
  
  // Info Pages
  ABOUT: '/about',
  CONTACT: '/contact',
  PRIVACY: '/privacy-policy',
  TERMS: '/terms-conditions',
  SHIPPING: '/shipping-policy',
  REFUND: '/refund-policy',
};

// Vendor Routes
export const VENDOR_ROUTES = {
  LOGIN: '/vendor/login',
  RESET_PASSWORD: '/vendor/reset-password',
  DASHBOARD: '/vendor/dashboard',
  
  // Products
  PRODUCTS: '/vendor/products',
  ADD_PRODUCT: '/vendor/products/add',
  EDIT_PRODUCT: '/vendor/products/edit/:id',
  
  // Categories
  CATEGORIES: '/vendor/categories',
  
  // Inventory
  INVENTORY: '/vendor/inventory',
  
  // Orders
  ORDERS: '/vendor/orders',
  ORDER_DETAILS: '/vendor/orders/:id',
  
  // Payments
  PAYMENTS: '/vendor/payments',
  PAYMENT_DETAILS: '/vendor/payments/:id',
  
  // Customers
  CUSTOMERS: '/vendor/customers',
  CUSTOMER_DETAILS: '/vendor/customers/:id',
  
  // Coupons
  COUPONS: '/vendor/coupons',
  
  // Reviews
  REVIEWS: '/vendor/reviews',
  
  // Messages
  MESSAGES: '/vendor/messages',
  
  // Banners
  BANNERS: '/vendor/banners',
  
  // Shipping
  SHIPPING_RATES: '/vendor/shipping-rates',
  
  // Reports
  REPORTS: '/vendor/reports',
  
  // Settings
  SETTINGS: '/vendor/settings',
};

// API Endpoints (relative to base URL)
export const API_ENDPOINTS = {
  // Public
  CATEGORIES: '/categories',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:slug',
  PRODUCT_REVIEWS: '/products/:id/reviews',
  BANNERS: '/banners',
  SETTINGS: '/settings',
  CONTACT: '/contact',
  TRACK_ORDER: '/orders/track',
  CART_VALIDATE: '/cart/validate',
  
  // Customer Auth
  CUSTOMER_LOGIN: '/customer/auth/login',
  CUSTOMER_FORGOT_PASSWORD: '/customer/auth/forgot-password',
  CUSTOMER_RESET_PASSWORD: '/customer/auth/reset-password',
  CUSTOMER_ME: '/customer/auth/me',
  CUSTOMER_PROFILE: '/customer/auth/profile',
  
  // Customer
  ADDRESSES: '/customer/addresses',
  ORDERS: '/customer/orders',
  ORDER_DETAIL: '/customer/orders/:id',
  CREATE_REVIEW: '/customer/products/:id/reviews',
  APPLY_COUPON: '/customer/coupons/apply',
  
  // Vendor Auth
  VENDOR_LOGIN: '/vendor/auth/login',
  VENDOR_RESET_PASSWORD: '/vendor/auth/reset-password',
  VENDOR_ME: '/vendor/auth/me',
  
  // Vendor
  VENDOR_DASHBOARD: '/vendor/dashboard',
  VENDOR_PRODUCTS: '/vendor/products',
  VENDOR_CATEGORIES: '/vendor/categories',
  VENDOR_INVENTORY: '/vendor/inventory',
  VENDOR_ORDERS: '/vendor/orders',
  VENDOR_PAYMENTS: '/vendor/payments',
  VENDOR_CUSTOMERS: '/vendor/customers',
  VENDOR_COUPONS: '/vendor/coupons',
  VENDOR_REVIEWS: '/vendor/reviews',
  VENDOR_MESSAGES: '/vendor/messages',
  VENDOR_BANNERS: '/vendor/banners',
  VENDOR_SHIPPING_RATES: '/vendor/shipping-rates',
  VENDOR_REPORTS: '/vendor/reports',
  VENDOR_SETTINGS: '/vendor/settings',
  VENDOR_UPLOAD: '/vendor/uploads/image',
  VENDOR_UPLOAD_MULTIPLE: '/vendor/uploads/images',
  
  // Payments
  PAYMENT_CREATE_ORDER: '/payments/create-order',
  PAYMENT_VERIFY: '/payments/verify',
};
