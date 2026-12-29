import { createContext, useState, useEffect, useContext } from 'react';
import { getStorageItem, setStorageItem, removeStorageItem, STORAGE_KEYS } from '../utils/storage';
import axiosInstance from '../api/axios';

export const AuthContext = createContext(null);

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from storage on mount
  useEffect(() => {
    const storedToken = getStorageItem(STORAGE_KEYS.AUTH_TOKEN);
    const storedUser = getStorageItem(STORAGE_KEYS.USER);

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
    }

    setLoading(false);
  }, []);

  // Listen for logout event (from token expiration)
  useEffect(() => {
    const handleLogout = () => {
      logout();
    };

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = async (userDataOrCredentials, tokenOrIsVendor = false) => {
    // If tokenOrIsVendor is a string, it's a token (OTP flow)
    if (typeof tokenOrIsVendor === 'string') {
      const userData = userDataOrCredentials;
      const authToken = tokenOrIsVendor;
      
      setUser(userData);
      setToken(authToken);
      setStorageItem(STORAGE_KEYS.USER, userData);
      setStorageItem(STORAGE_KEYS.AUTH_TOKEN, authToken);

      return { success: true, user: userData };
    }

    // Otherwise, it's the old flow (email/password)
    try {
      const isVendor = tokenOrIsVendor;
      const endpoint = isVendor ? '/vendor/auth/login' : '/auth/login';
      const response = await axiosInstance.post(endpoint, userDataOrCredentials);

      if (response.success) {
        // Handle both response formats:
        // 1. Direct: { success: true, token, user }
        // 2. Nested: { success: true, data: { token, user } }
        const userData = response.user || response.data?.user || response.data;
        const authToken = response.token || response.data?.token;
        
        if (!userData || !authToken) {
          console.error('Invalid response structure:', response);
          return { 
            success: false, 
            message: 'Invalid login response' 
          };
        }
        
        setUser(userData);
        setToken(authToken);
        setStorageItem(STORAGE_KEYS.USER, userData);
        setStorageItem(STORAGE_KEYS.AUTH_TOKEN, authToken);

        return { success: true, user: userData };
      }

      return { success: false, message: response.message };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.message || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axiosInstance.post('/auth/register', userData);

      if (response.success) {
        const { user: newUser, token: authToken } = response;
        
        setUser(newUser);
        setToken(authToken);
        setStorageItem(STORAGE_KEYS.USER, newUser);
        setStorageItem(STORAGE_KEYS.AUTH_TOKEN, authToken);

        return { success: true, user: newUser };
      }

      return { success: false, message: response.message };
    } catch (error) {
      return { 
        success: false, 
        message: error.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    removeStorageItem(STORAGE_KEYS.USER);
    removeStorageItem(STORAGE_KEYS.AUTH_TOKEN);
    removeStorageItem(STORAGE_KEYS.CART);
  };

  const updateUser = (userData) => {
    setUser(userData);
    setStorageItem(STORAGE_KEYS.USER, userData);
  };

  const isAuthenticated = !!token && !!user;
  const isVendor = user?.role === 'vendor';
  const isCustomer = user?.role === 'customer';

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    isVendor,
    isCustomer,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
