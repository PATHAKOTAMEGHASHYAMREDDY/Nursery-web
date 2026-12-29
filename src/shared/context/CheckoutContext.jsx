import { createContext, useState, useCallback, useContext } from 'react';
import PropTypes from 'prop-types';

export const CheckoutContext = createContext(null);

export const CheckoutProvider = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [orderSummary, setOrderSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToStep = useCallback((step) => {
    setCurrentStep(step);
  }, []);

  const selectAddress = useCallback((address) => {
    setSelectedAddress(address);
  }, []);

  const selectPaymentMethod = useCallback((method) => {
    setPaymentMethod(method);
  }, []);

  const updateOrderSummary = useCallback((summary) => {
    setOrderSummary(summary);
  }, []);

  const resetCheckout = useCallback(() => {
    setCurrentStep(1);
    setSelectedAddress(null);
    setPaymentMethod('razorpay');
    setOrderSummary(null);
  }, []);

  const value = {
    currentStep,
    selectedAddress,
    paymentMethod,
    orderSummary,
    loading,
    setLoading,
    nextStep,
    prevStep,
    goToStep,
    selectAddress,
    selectPaymentMethod,
    updateOrderSummary,
    resetCheckout,
  };

  return (
    <CheckoutContext.Provider value={value}>
      {children}
    </CheckoutContext.Provider>
  );
};

CheckoutProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error('useCheckout must be used within CheckoutProvider');
  }
  return context;
};
