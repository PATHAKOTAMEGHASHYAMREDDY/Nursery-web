/**
 * Client-Side Password Hashing Utility
 * 
 * ⚠️ WARNING: This reduces security compared to server-side hashing
 * This is implemented per user request, but is NOT recommended by security experts.
 * 
 * Security implications:
 * - The hash becomes the effective password
 * - Cannot add server-side salt
 * - Cannot upgrade hashing algorithm easily
 * - Still visible in Network tab (hash instead of password)
 */

import bcrypt from 'bcryptjs';

/**
 * Hash password on client-side before sending to server
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export const hashPassword = async (password) => {
  try {
    // Use 10 salt rounds (same as backend)
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    return hash;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
};

/**
 * Hash password synchronously (for forms)
 * @param {string} password - Plain text password
 * @returns {string} Hashed password
 */
export const hashPasswordSync = (password) => {
  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    return hash;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
};

export default {
  hashPassword,
  hashPasswordSync,
};
