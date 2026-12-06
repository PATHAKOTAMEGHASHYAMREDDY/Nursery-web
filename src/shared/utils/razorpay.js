/**
 * Load Razorpay script dynamically
 * @returns {Promise<boolean>} True if loaded successfully
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    // Check if already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      console.error('Failed to load Razorpay script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Display Razorpay payment modal
 * @param {Object} options - Payment options
 * @param {Function} onSuccess - Success callback
 * @param {Function} onFailure - Failure callback
 * @returns {Promise<void>}
 */
export const displayRazorpay = async (options, onSuccess, onFailure) => {
  console.log('🔐 Razorpay - Starting payment flow');
  console.log('  Options:', {
    amount: options.amount,
    currency: options.currency,
    orderId: options.orderId,
    keyId: import.meta.env.VITE_RAZORPAY_KEY_ID
  });

  const loaded = await loadRazorpayScript();

  if (!loaded) {
    console.error('❌ Razorpay - Failed to load SDK');
    onFailure(new Error('Razorpay SDK failed to load'));
    return;
  }

  console.log('✅ Razorpay - SDK loaded successfully');

  const razorpayOptions = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: options.amount, // Amount in paise
    currency: options.currency || 'INR',
    name: options.name || 'Green Nursery',
    description: options.description || 'Order Payment',
    image: options.image || '/logo.png',
    order_id: options.orderId,
    handler: function (response) {
      console.log('✅ Razorpay - Payment successful');
      console.log('  Payment ID:', response.razorpay_payment_id);
      console.log('  Order ID:', response.razorpay_order_id);
      onSuccess({
        razorpayPaymentId: response.razorpay_payment_id,
        razorpayOrderId: response.razorpay_order_id,
        razorpaySignature: response.razorpay_signature,
      });
    },
    prefill: {
      name: options.customerName || '',
      email: options.customerEmail || '',
      contact: options.customerPhone || '',
    },
    notes: options.notes || {},
    theme: {
      color: options.themeColor || '#16a34a', // green-600
    },
    modal: {
      ondismiss: function () {
        console.log('⚠️ Razorpay - Payment modal dismissed by user');
        onFailure(new Error('Payment cancelled by user'));
      },
      escape: false,
      backdropclose: false,
    },
  };

  console.log('📱 Razorpay - Opening payment modal...');
  
  try {
    const razorpay = new window.Razorpay(razorpayOptions);
    
    razorpay.on('payment.failed', function (response) {
      console.error('❌ Razorpay - Payment failed');
      console.error('  Error:', response.error);
      onFailure(new Error(response.error.description || 'Payment failed'));
    });
    
    razorpay.open();
  } catch (error) {
    console.error('❌ Razorpay - Error opening modal:', error);
    onFailure(error);
  }
};

/**
 * Format amount to paise (Razorpay requires amount in paise)
 * @param {number} amount - Amount in rupees
 * @returns {number} Amount in paise
 */
export const convertToPaise = (amount) => {
  return Math.round(amount * 100);
};

/**
 * Format amount from paise to rupees
 * @param {number} paise - Amount in paise
 * @returns {number} Amount in rupees
 */
export const convertToRupees = (paise) => {
  return paise / 100;
};
