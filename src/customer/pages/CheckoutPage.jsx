import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import CheckoutStepper from '../components/CheckoutStepper';
import AddressCard from '../components/AddressCard';
import AddressForm from '../components/AddressForm';
import CouponSelector from '../components/CouponSelector';
import Button from '../../shared/components/Button';
import Loader from '../../shared/components/Loader';
import ConfirmModal from '../../shared/components/ConfirmModal';
import { useCart } from '../../shared/hooks/useCart';
import { useToast } from '../../shared/hooks/useToast';
import { useConfirm } from '../../shared/hooks/useConfirm';
import { useCheckout } from '../../shared/context/CheckoutContext';
import { getAddresses, createAddress, updateAddress, deleteAddress } from '../../shared/services/addressService';
import { calculateTotal, createRazorpayOrder, placeOrder } from '../../shared/services/checkoutService';
import { displayRazorpay } from '../../shared/utils/razorpay';
import { formatCurrency } from '../../shared/utils/formatters';
import { getPrice, showPlaceholder, PLACEHOLDER_IMAGE } from '../../shared/utils/product';

const NO_TOTALS = { subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0 };

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cartItems, subtotal, cartCount, clearCart, loading: cartLoading } = useCart();
  const { showToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const { currentStep, selectedAddress, selectAddress, nextStep, prevStep } = useCheckout();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const orderPlaced = useRef(false); // Prevents the "cart is empty" redirect after the order

  // Totals come from the server, so this page always shows what will be charged
  const [totals, setTotals] = useState(NO_TOTALS);
  const [totalsError, setTotalsError] = useState('');
  const [shippingUnavailable, setShippingUnavailable] = useState(false);
  const [calculating, setCalculating] = useState(true);

  const couponCode = appliedCoupon?.code || null;
  const items = useMemo(
    () => cartItems.map((item) => ({ productId: item.productId || item.id, quantity: item.quantity })),
    [cartItems]
  );
  const readyToPay = !!selectedAddress && !calculating && !totalsError;

  // Go back to the cart when there is nothing to order
  useEffect(() => {
    if (!cartLoading && cartCount === 0 && !processingPayment && !orderPlaced.current) {
      showToast('Your cart is empty', 'error');
      navigate('/cart');
    }
  }, [cartLoading, cartCount, processingPayment, navigate, showToast]);

  // Load saved addresses once
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await getAddresses();
        const addressList = Array.isArray(response?.data) ? response.data : [];
        setAddresses(addressList);

        // Auto-select default address
        const defaultAddress = addressList.find((addr) => addr.is_default);
        if (defaultAddress) {
          selectAddress(defaultAddress);
        }
      } catch (error) {
        setAddresses([]);
        showToast(error.message || 'Failed to load addresses', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, [selectAddress, showToast]);

  // Work out the totals again when the cart, coupon or address changes
  useEffect(() => {
    if (cartLoading || items.length === 0 || orderPlaced.current) return undefined;

    let cancelled = false;
    const shippingAddressId = selectedAddress?.id;

    const calculate = async () => {
      setCalculating(true);
      try {
        const response = await calculateTotal({ items, couponCode, shippingAddressId });
        if (cancelled) return;
        setTotals(response.data);
        setTotalsError('');
        setShippingUnavailable(false);
      } catch (error) {
        if (cancelled) return;

        // If it works without the coupon, the coupon is the problem: remove it and say why
        if (couponCode) {
          const works = await calculateTotal({ items, shippingAddressId }).catch(() => null);
          if (cancelled) return;
          if (works) {
            setAppliedCoupon(null);
            showToast(error.message || 'This coupon can no longer be used', 'warning');
            return;
          }
        }

        const noShipping = !!error.data?.shippingUnavailable;
        const fallback = noShipping
          ? await calculateTotal({ items, couponCode }).catch(() => null)
          : null;
        if (cancelled) return;
        setTotals(fallback?.data || NO_TOTALS);
        setShippingUnavailable(noShipping);
        setTotalsError(
          noShipping
            ? `Sorry, we do not deliver to ${selectedAddress?.state || 'this state'} yet. Please choose another address.`
            : error.message || 'Could not calculate the total. Please try again.'
        );
      } finally {
        if (!cancelled) setCalculating(false);
      }
    };

    calculate();
    return () => {
      cancelled = true;
    };
  }, [cartLoading, items, couponCode, selectedAddress, showToast]);

  const handleAddressSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const response = editingAddress
        ? await updateAddress(editingAddress.id, formData)
        : await createAddress(formData);
      const saved = response.data;

      setAddresses((prev) => {
        // Only one address can be the default
        const others = prev.map((addr) => (saved.is_default ? { ...addr, is_default: false } : addr));
        return editingAddress
          ? others.map((addr) => (addr.id === saved.id ? saved : addr))
          : [saved, ...others];
      });

      // Use the new address, or the new details of the one already chosen
      if (!editingAddress || selectedAddress?.id === saved.id) {
        selectAddress(saved);
      }

      showToast(`Address ${editingAddress ? 'updated' : 'added'} successfully`, 'success');
      setAddressFormOpen(false);
      setEditingAddress(null);
    } catch (error) {
      showToast(error.message || 'Failed to save address', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAddress = async (address) => {
    const confirmed = await confirm({
      title: 'Delete Address',
      message: 'Are you sure you want to delete this address? This action cannot be undone.',
      type: 'danger',
    });
    
    if (!confirmed) return;

    try {
      await deleteAddress(address.id);
      showToast('Address deleted successfully', 'success');
      setAddresses((prev) => prev.filter((addr) => addr.id !== address.id));
      if (selectedAddress?.id === address.id) {
        selectAddress(null);
      }
    } catch (error) {
      showToast(error.message || 'Failed to delete address', 'error');
    }
  };

  const handleContinueToPayment = () => {
    if (!selectedAddress) {
      showToast('Please select a shipping address', 'error');
      return;
    }
    if (totalsError) {
      showToast(totalsError, 'error');
      return;
    }
    nextStep();
  };

  const handlePlaceOrder = async () => {
    if (!readyToPay) return;

    setProcessingPayment(true);
    const order = { items, couponCode, shippingAddressId: selectedAddress.id };

    try {
      // Step 1: Create Razorpay order. The server works out the amount.
      const { data: payment } = await createRazorpayOrder(order);

      if (payment.amount !== Math.round(totals.total * 100)) {
        // A price or shipping rate changed after this page was opened
        setTotals(payment.summary);
        showToast('Prices have changed. Please check the new total before you pay.', 'warning', 6000);
        setProcessingPayment(false);
        return;
      }

      // Step 2: Display Razorpay payment modal
      await displayRazorpay(
        {
          orderId: payment.orderId,
          amount: payment.amount,
          currency: payment.currency,
          keyId: payment.keyId,
          name: 'Green Nursery',
          description: 'Order Payment',
          customerName: selectedAddress.full_name,
          customerPhone: selectedAddress.phone,
        },
        async (paymentData) => {
          // Step 3: Payment success - Place order
          try {
            const orderResponse = await placeOrder({
              ...order,
              paymentMethod: 'razorpay',
              razorpayOrderId: paymentData.razorpayOrderId,
              razorpayPaymentId: paymentData.razorpayPaymentId,
              razorpaySignature: paymentData.razorpaySignature,
              quoteToken: payment.quoteToken,
            });

            orderPlaced.current = true;
            clearCart();
            showToast('Order placed successfully!', 'success');

            const orderNumber = orderResponse?.data?.order_number;
            navigate(orderNumber ? `/order-success/${orderNumber}` : '/account/orders', { replace: true });
          } catch (error) {
            console.error('Order placement error:', error);
            showToast(error.message || 'Failed to place order', 'error');
            navigate('/order-failed');
          } finally {
            setProcessingPayment(false);
          }
        },
        (error) => {
          // Step 4: Payment failed
          showToast(error.message || 'Payment failed', 'error');
          setProcessingPayment(false);
        }
      );
    } catch (error) {
      showToast(error.message || 'Failed to initiate payment', 'error');
      setProcessingPayment(false);
    }
  };

  if (loading || cartLoading) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-8">
          <Loader text="Loading checkout..." />
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      {/* Confirm Modal */}
      <ConfirmModal {...confirmState} />
      
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

          {/* Stepper */}
          <CheckoutStepper currentStep={currentStep} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Step 1: Address Selection */}
              {currentStep === 1 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Select Shipping Address
                    </h2>
                    <Button
                      onClick={() => {
                        setEditingAddress(null);
                        setAddressFormOpen(true);
                      }}
                      variant="outline"
                      size="sm"
                    >
                      + Add New Address
                    </Button>
                  </div>

                  {addresses.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-600 mb-4">No addresses found</p>
                      <Button
                        onClick={() => setAddressFormOpen(true)}
                        variant="primary"
                      >
                        Add Your First Address
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {addresses.map((address) => (
                        <AddressCard
                          key={address.id}
                          address={address}
                          selected={selectedAddress?.id === address.id}
                          onSelect={selectAddress}
                          onEdit={(addr) => {
                            setEditingAddress(addr);
                            setAddressFormOpen(true);
                          }}
                          onDelete={handleDeleteAddress}
                        />
                      ))}
                    </div>
                  )}

                  {totalsError && selectedAddress && (
                    <p role="alert" className="mt-6 text-sm text-red-600">{totalsError}</p>
                  )}

                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={handleContinueToPayment}
                      variant="primary"
                      disabled={!readyToPay}
                    >
                      Continue to Payment
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 2: Payment */}
              {currentStep === 2 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Payment Method
                  </h2>

                  {/* Selected Address Summary */}
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">
                      Delivering to:
                    </h3>
                    <AddressCard
                      address={selectedAddress}
                      selected={false}
                      showActions={false}
                    />
                  </div>

                  {/* Payment Option */}
                  <div className="border-2 border-green-600 rounded-lg p-4 bg-green-50 mb-6">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked
                        readOnly
                        className="w-5 h-5 text-green-600"
                      />
                      <div>
                        <div className="font-semibold text-gray-900">Razorpay</div>
                        <div className="text-sm text-gray-600">
                          Pay securely using Card, UPI, Net Banking, or Wallets
                        </div>
                      </div>
                      <img
                        src="https://razorpay.com/assets/razorpay-glyph.svg"
                        alt="Razorpay"
                        className="w-12 h-12 ml-auto"
                      />
                    </div>
                  </div>

                  {totalsError && (
                    <p role="alert" className="mb-4 text-sm text-red-600">{totalsError}</p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button onClick={prevStep} variant="outline" disabled={processingPayment}>
                      Back
                    </Button>
                    <Button
                      onClick={handlePlaceOrder}
                      variant="primary"
                      disabled={processingPayment || !readyToPay}
                      className="flex-1"
                    >
                      {processingPayment ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg
                            className="animate-spin h-5 w-5"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                              fill="none"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Processing...
                        </span>
                      ) : (
                        calculating ? 'Calculating...' : `Pay ${formatCurrency(totals.total)}`
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Order Summary
                </h3>

                {/* Cart Items */}
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {cartItems && cartItems.length > 0 ? (
                    cartItems.map((item) => (
                      <div key={item.id || item.productId} className="flex gap-3">
                        <img
                          src={item.image_url || PLACEHOLDER_IMAGE}
                          alt={item.name || 'Product'}
                          className="w-16 h-16 object-cover rounded bg-gray-100"
                          onError={showPlaceholder}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            Qty: {item.quantity} × {formatCurrency(getPrice(item))}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-4">No items in cart</p>
                  )}
                </div>

                {/* Coupon Selector */}
                <div className="mb-4">
                  <CouponSelector
                    orderAmount={subtotal}
                    onApplyCoupon={setAppliedCoupon}
                    appliedCoupon={
                      appliedCoupon && {
                        ...appliedCoupon,
                        discount_amount: totals.discount || appliedCoupon.discount_amount,
                      }
                    }
                  />
                </div>

                {/* Price Breakdown */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal</span>
                    <span>{formatCurrency(totals.subtotal || subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-{formatCurrency(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-700">
                    <span>Shipping</span>
                    <span>
                      {!selectedAddress ? (
                        <span className="text-sm text-gray-500">Select address</span>
                      ) : calculating ? (
                        <span className="text-sm text-gray-500">Calculating...</span>
                      ) : shippingUnavailable ? (
                        <span className="text-sm text-red-600">Not available</span>
                      ) : totalsError ? (
                        '-'
                      ) : totals.shipping === 0 ? (
                        'FREE'
                      ) : (
                        formatCurrency(totals.shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Tax (GST 18%)</span>
                    <span>{totals.subtotal ? formatCurrency(totals.tax) : '-'}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-green-600">{readyToPay || totals.total ? formatCurrency(totals.total) : '-'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Address Form Modal */}
      <AddressForm
        isOpen={addressFormOpen}
        onClose={() => {
          setAddressFormOpen(false);
          setEditingAddress(null);
        }}
        onSubmit={handleAddressSubmit}
        address={editingAddress}
        loading={submitting}
      />
    </CustomerLayout>
  );
};

export default CheckoutPage;
