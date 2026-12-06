import { useState, useEffect } from 'react';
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
import { createRazorpayOrder, placeOrder, getShippingRate } from '../../shared/services/checkoutService';
import { displayRazorpay } from '../../shared/utils/razorpay';
import { formatCurrency } from '../../shared/utils/formatters';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cartItems, subtotal, cartCount, clearCart } = useCart();
  const toast = useToast();
  const { confirmState, confirm } = useConfirm();
  const { currentStep, selectedAddress, selectAddress, nextStep, prevStep } = useCheckout();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false); // Flag to prevent redirect after order
  const [shippingRate, setShippingRate] = useState(0);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Order calculations
  const discount = appliedCoupon?.discount_amount || 0;
  const shipping = shippingRate;
  const tax = (subtotal - discount) * 0.18; // 18% GST
  const total = subtotal - discount + shipping + tax;

  useEffect(() => {
    // Don't redirect if we're processing payment or order was just placed
    if (processingPayment || orderPlaced) {
      return;
    }
    
    // Redirect if cart is empty
    if (cartCount === 0) {
      toast.showToast('Your cart is empty', 'error');
      navigate('/cart');
      return;
    }

    fetchAddresses();
  }, [cartCount, processingPayment, orderPlaced]);

  // Fetch shipping rate when address is selected
  useEffect(() => {
    const fetchShippingRate = async () => {
      if (!selectedAddress || !selectedAddress.state) {
        setShippingRate(0);
        return;
      }

      setLoadingShipping(true);
      try {
        const response = await getShippingRate({
          state_name: selectedAddress.state
        });
        
        // Response structure: { success: true, data: { shipping_rate: 120, state: "..." } }
        if (response?.data?.shipping_rate !== undefined) {
          setShippingRate(response.data.shipping_rate);
        } else {
          setShippingRate(0);
        }
      } catch (error) {
        console.error('Error fetching shipping rate:', error);
        // Don't show error toast, just set shipping to 0
        setShippingRate(0);
      } finally {
        setLoadingShipping(false);
      }
    };

    fetchShippingRate();
  }, [selectedAddress]);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await getAddresses();
      // Response structure: { success: true, data: [...] }
      const addressList = Array.isArray(response?.data) ? response.data : [];
      setAddresses(addressList);

      // Auto-select default address
      const defaultAddress = addressList.find((addr) => addr.is_default);
      if (defaultAddress && !selectedAddress) {
        selectAddress(defaultAddress);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      setAddresses([]); // Set empty array on error
      toast.showToast(error.message || 'Failed to load addresses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editingAddress) {
        const response = await updateAddress(editingAddress.id, formData);
        toast.showToast('Address updated successfully', 'success');
        const updatedAddress = response?.data || response;
        setAddresses((prev) =>
          prev.map((addr) => (addr.id === editingAddress.id ? updatedAddress : addr))
        );
      } else {
        const response = await createAddress(formData);
        toast.showToast('Address added successfully', 'success');
        const newAddress = response?.data || response;
        setAddresses((prev) => [newAddress, ...prev]);
        selectAddress(newAddress);
      }
      setAddressFormOpen(false);
      setEditingAddress(null);
    } catch (error) {
      toast.showToast(error.message || 'Failed to save address', 'error');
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
      toast.showToast('Address deleted successfully', 'success');
      setAddresses((prev) => prev.filter((addr) => addr.id !== address.id));
      if (selectedAddress?.id === address.id) {
        selectAddress(null);
      }
    } catch (error) {
      toast.showToast(error.message || 'Failed to delete address', 'error');
    }
  };

  const handleContinueToPayment = () => {
    console.log('🚀 handleContinueToPayment called');
    console.log('  Selected address:', selectedAddress);
    console.log('  Current step:', currentStep);
    
    if (!selectedAddress) {
      console.log('  ❌ No address selected');
      toast.showToast('Please select a shipping address', 'error');
      return;
    }
    
    console.log('  ✅ Proceeding to payment step');
    nextStep();
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.showToast('Please select a shipping address', 'error');
      return;
    }

    setProcessingPayment(true);

    try {
      // Step 1: Create Razorpay order
      const razorpayResponse = await createRazorpayOrder({
        amount: total,
        notes: {
          addressId: selectedAddress.id,
        },
      });

      console.log('💳 Razorpay order created:', razorpayResponse);

      // Step 2: Display Razorpay payment modal
      await displayRazorpay(
        {
          orderId: razorpayResponse.data.orderId,
          amount: razorpayResponse.data.amount,
          currency: razorpayResponse.data.currency,
          name: 'Green Nursery',
          description: 'Order Payment',
          customerName: selectedAddress.full_name,
          customerPhone: selectedAddress.phone,
        },
        async (paymentData) => {
          // Step 3: Payment success - Place order
          console.log('💳 Payment successful, placing order...');
          console.log('  Payment data:', paymentData);
          
          try {
            const orderData = {
              shippingAddressId: selectedAddress.id,
              paymentMethod: 'razorpay',
              razorpayOrderId: paymentData.razorpayOrderId,
              razorpayPaymentId: paymentData.razorpayPaymentId,
              razorpaySignature: paymentData.razorpaySignature,
              items: cartItems?.map((item) => ({
                productId: item.productId || item.id,
                variantId: item.variant_id,
                quantity: item.quantity,
                price: item.sale_price || item.price,  // Fix: fallback to price
              })),
              subtotal,
              discount,
              shipping,
              tax,
              total,
              couponCode: appliedCoupon?.code || null,
            };

            console.log('  Sending order data:', orderData);

            const orderResponse = await placeOrder(orderData);
            
            console.log('✅ Order placed successfully!');
            console.log('  Order response:', orderResponse);
            
            // Set flag to prevent cart empty redirect
            setOrderPlaced(true);
            
            // Clear cart
            clearCart();
            console.log('🛒 Cart cleared');
            
            toast.showToast('Order placed successfully!', 'success');
            
            // Access order_number from response.data
            const orderNumber = orderResponse?.data?.order_number || orderResponse?.order_number;
            
            console.log('  Order number:', orderNumber);
            console.log('  Navigating to:', `/order-success/${orderNumber}`);
            
            if (orderNumber) {
              navigate(`/order-success/${orderNumber}`, { replace: true });
            } else {
              console.error('❌ No order number in response:', orderResponse);
              navigate('/account/orders', { replace: true }); // Fallback to orders list
            }
          } catch (error) {
            console.error('❌ Order placement error:', error);
            toast.showToast(error.message || 'Failed to place order', 'error');
            navigate('/order-failed');
          } finally {
            setProcessingPayment(false);
          }
        },
        (error) => {
          // Step 4: Payment failed
          console.error('Payment error:', error);
          toast.showToast(error.message || 'Payment failed', 'error');
          setProcessingPayment(false);
        }
      );
    } catch (error) {
      console.error('Checkout error:', error);
      toast.showToast(error.message || 'Failed to initiate payment', 'error');
      setProcessingPayment(false);
    }
  };

  if (loading) {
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
                          onSelect={(addr) => {
                            console.log('📍 Address selected:', addr);
                            selectAddress(addr);
                          }}
                          onEdit={(addr) => {
                            setEditingAddress(addr);
                            setAddressFormOpen(true);
                          }}
                          onDelete={handleDeleteAddress}
                        />
                      ))}
                    </div>
                  )}

                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={handleContinueToPayment}
                      variant="primary"
                      disabled={!selectedAddress}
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

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button onClick={prevStep} variant="outline">
                      Back
                    </Button>
                    <Button
                      onClick={handlePlaceOrder}
                      variant="primary"
                      disabled={processingPayment}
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
                        `Pay ${formatCurrency(total)}`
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
                          src={item.image_url || '/placeholder-plant.png'}
                          alt={item.name || 'Product'}
                          className="w-16 h-16 object-cover rounded bg-gray-100"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/60/10b981/ffffff?text=Plant';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            Qty: {item.quantity} × {formatCurrency(item.sale_price)}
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
                    onApplyCoupon={(coupon) => {
                      console.log('💳 Coupon applied:', coupon);
                      setAppliedCoupon(coupon);
                    }}
                    appliedCoupon={appliedCoupon}
                  />
                </div>

                {/* Price Breakdown */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-700">
                    <span>Shipping</span>
                    <span>
                      {loadingShipping ? (
                        <span className="text-sm text-gray-500">Calculating...</span>
                      ) : !selectedAddress ? (
                        <span className="text-sm text-gray-500">Select address</span>
                      ) : shipping === 0 ? (
                        'FREE'
                      ) : (
                        formatCurrency(shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Tax (GST 18%)</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-green-600">{formatCurrency(total)}</span>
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
