import axiosInstance from '../api/axios';

/**
 * Traditional email + password login
 */
export const loginWithPassword = async (email, password) => {
  const response = await axiosInstance.post('/auth/login', { 
    email, 
    password 
  });
  return response;
};

/**
 * Request OTP for registration (Step 1)
 */
export const requestRegisterOTP = async (email) => {
  const response = await axiosInstance.post('/auth/request-register-otp', { email });
  return response;
};

/**
 * Verify registration OTP (Step 2)
 */
export const verifyRegisterOTP = async (email, otp) => {
  const response = await axiosInstance.post('/auth/verify-register-otp', { email, otp });
  return response;
};

/**
 * Complete registration with user details (Step 3)
 */
export const completeRegistration = async (data) => {
  const response = await axiosInstance.post('/auth/complete-registration', data);
  return response;
};

/**
 * Request OTP for login
 */
export const requestLoginOTP = async (email) => {
  const response = await axiosInstance.post('/auth/request-login-otp', { email });
  return response;
};

/**
 * Verify login OTP and get token
 */
export const verifyLoginOTP = async (email, otp) => {
  const response = await axiosInstance.post('/auth/verify-login-otp', { email, otp });
  return response;
};

/**
 * Register new user (request OTP)
 */
export const register = async (data) => {
  const response = await axiosInstance.post('/auth/register', data);
  return response;
};

/**
 * Verify registration OTP and create account
 */
export const verifyRegistrationOTP = async (email, otp) => {
  const response = await axiosInstance.post('/auth/verify-registration-otp', { email, otp });
  return response;
};

/**
 * Request password reset OTP
 */
export const forgotPassword = async (email) => {
  const response = await axiosInstance.post('/auth/forgot-password', { email });
  return response;
};

/**
 * Reset password with OTP
 */
export const resetPassword = async (email, otp, new_password) => {
  const response = await axiosInstance.post('/auth/reset-password', { 
    email, 
    otp, 
    new_password 
  });
  return response;
};

/**
 * Resend OTP
 */
export const resendOTP = async (email, purpose) => {
  const response = await axiosInstance.post('/auth/resend-otp', { email, purpose });
  return response;
};

/**
 * Check a password reset OTP without using it up
 */
export const verifyResetOTP = async (email, otp) => {
  const response = await axiosInstance.post('/auth/verify-reset-otp', { email, otp });
  return response;
};

export const authService = {
  verifyResetOTP,
  loginWithPassword,
  requestRegisterOTP,
  verifyRegisterOTP,
  completeRegistration,
  requestLoginOTP,
  verifyLoginOTP,
  register,
  verifyRegistrationOTP,
  forgotPassword,
  resetPassword,
  resendOTP
};
