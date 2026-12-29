/**
 * Secure Logger Utility
 * Prevents sensitive data logging in production
 */

const isProduction = import.meta.env.PROD;
const enableLogs = import.meta.env.VITE_ENABLE_CONSOLE_LOGS === 'true';

/**
 * Safe console.log that only works in development
 */
export const log = (...args) => {
  if (!isProduction || enableLogs) {
    console.log(...args);
  }
};

/**
 * Safe console.error (always enabled for critical errors)
 */
export const error = (...args) => {
  console.error(...args);
};

/**
 * Safe console.warn
 */
export const warn = (...args) => {
  if (!isProduction || enableLogs) {
    console.warn(...args);
  }
};

/**
 * Safe console.info
 */
export const info = (...args) => {
  if (!isProduction || enableLogs) {
    console.info(...args);
  }
};

/**
 * Redact sensitive data from objects before logging
 */
export const redactSensitive = (data) => {
  if (!data || typeof data !== 'object') return data;

  const sensitiveKeys = [
    'password',
    'password_hash',
    'token',
    'accessToken',
    'refreshToken',
    'otp',
    'secret',
    'apiKey',
    'api_key',
    'secretKey',
    'secret_key',
    'privateKey',
    'private_key',
    'creditCard',
    'credit_card',
    'cvv',
    'ssn',
    'Authorization',
  ];

  const redacted = { ...data };

  for (const key in redacted) {
    if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive.toLowerCase()))) {
      redacted[key] = '[REDACTED]';
    } else if (typeof redacted[key] === 'object' && redacted[key] !== null) {
      redacted[key] = redactSensitive(redacted[key]);
    }
  }

  return redacted;
};

/**
 * Safe API request logging (redacts sensitive data)
 */
export const logApiRequest = (method, url, data = null) => {
  if (!isProduction || enableLogs) {
    console.log(`🌐 API ${method}:`, url);
    if (data) {
      console.log('   Data:', redactSensitive(data));
    }
  }
};

/**
 * Safe API response logging (redacts sensitive data)
 */
export const logApiResponse = (method, url, status, data = null) => {
  if (!isProduction || enableLogs) {
    console.log(`✅ API ${method}:`, url, status);
    if (data) {
      console.log('   Response:', redactSensitive(data));
    }
  }
};

/**
 * Safe API error logging (redacts sensitive data)
 */
export const logApiError = (method, url, error) => {
  // Always log errors, but redact sensitive data
  console.error(`❌ API ${method}:`, url, error.status || 'Network Error');
  if (error.message) {
    console.error('   Message:', error.message);
  }
};

export const logger = {
  log,
  error,
  warn,
  info,
  redactSensitive,
  logApiRequest,
  logApiResponse,
  logApiError,
};

export default logger;
