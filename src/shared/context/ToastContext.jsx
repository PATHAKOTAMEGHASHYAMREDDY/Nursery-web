import { createContext, useState, useCallback, useContext, useMemo } from 'react';
import Toast from '../components/Toast';

export const ToastContext = createContext(null);

// Custom hook to use toast context
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    
    // Clear existing toasts and show only the new one
    setToasts([{ id, message, type, duration }]);

    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const success = useCallback((message, duration) => {
    return showToast(message, 'success', duration);
  }, [showToast]);

  const error = useCallback((message, duration) => {
    return showToast(message, 'error', duration);
  }, [showToast]);

  const warning = useCallback((message, duration) => {
    return showToast(message, 'warning', duration);
  }, [showToast]);

  const info = useCallback((message, duration) => {
    return showToast(message, 'info', duration);
  }, [showToast]);

  // FIX: Memoize value to prevent infinite loops in useEffect dependencies
  const value = useMemo(() => ({
    showToast,
    removeToast,
    success,
    error,
    warning,
    info,
  }), [showToast, removeToast, success, error, warning, info]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Show only the latest toast as a modal */}
      {toasts.length > 0 && (
        <Toast
          key={toasts[0].id}
          message={toasts[0].message}
          type={toasts[0].type}
          onClose={() => removeToast(toasts[0].id)}
        />
      )}
    </ToastContext.Provider>
  );
};
