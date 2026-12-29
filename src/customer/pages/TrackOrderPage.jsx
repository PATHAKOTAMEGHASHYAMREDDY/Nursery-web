import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Button from '../../shared/components/Button';
import Input from '../../shared/components/Input';
import { orderService } from '../../shared/services/orderService';
import { useToast } from '../../shared/context/ToastContext';
import { orderStatusColor, orderStatusLabel } from '../../shared/constants/orderStatus';
import { formatDate, formatDateTime, formatPrice } from '../../shared/utils/formatters';
import { showPlaceholder, PLACEHOLDER_IMAGE } from '../../shared/utils/product';

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState('');
  
  const { showToast } = useToast();
  const navigate = useNavigate();

  const getOrderTimeline = (order) => {
    const reached = (...statuses) => statuses.includes(order.status);
    const delivered = order.status === 'delivered';

    return [
      { status: 'pending', label: 'Order Placed', date: order.ordered_at || order.created_at, completed: true },
      {
        status: 'confirmed',
        label: 'Order Confirmed',
        date: order.confirmed_at,
        completed: reached('confirmed', 'paid', 'shipped', 'delivered'),
      },
      {
        status: 'paid',
        label: 'Payment Completed',
        date: order.payment_completed_at,
        completed: order.payment_status === 'completed',
      },
      { status: 'shipped', label: 'Shipped', date: order.shipped_at, completed: reached('shipped', 'delivered') },
      {
        status: 'delivered',
        label: delivered ? 'Delivered' : 'Expected Delivery',
        date: delivered ? order.delivered_at : order.expected_delivery_date,
        dateOnly: !delivered,
        completed: delivered,
      },
    ];
  };

  const getHeaderText = (order) => {
    if (order.status === 'cancelled') return 'Cancelled';
    if (order.status === 'delivered') {
      return order.delivered_at ? `Delivered on ${formatDate(order.delivered_at)}` : 'Delivered';
    }
    if (order.expected_delivery_date) return `Expected delivery: ${formatDate(order.expected_delivery_date)}`;
    return order.status === 'shipped' ? 'On the way' : 'Processing your order';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await orderService.trackOrder(orderNumber.trim(), email.trim());
      
      if (response && response.order) {
        setOrderData(response.order);
      } else {
        setError('Order not found. Please check your order number and email.');
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to track order';
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gray-50">
        {/* Hero Section */}
        <section className="leaf-band text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">Track Your Order</h1>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              Enter your order details to track your shipment
            </p>
          </div>
        </section>

        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto">
            {/* Tracking Form */}
            {!orderData && (
              <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Enter Order Details</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Order Number"
                    name="orderNumber"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    required
                    placeholder="e.g., ORD1733832045123"
                    error={error}
                  />

                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="john@example.com"
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full"
                    isLoading={loading}
                    disabled={loading}
                  >
                    Track Order
                  </Button>
                </form>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Tip:</strong> You can find your order number in the confirmation email sent to you after placing the order.
                  </p>
                </div>
              </div>
            )}

            {/* Order Status */}
            {orderData && (
              <div className="space-y-6">
                {/* Order Header */}
                <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Order #{orderData.order_number}</h2>
                      <p className="text-gray-600 mt-1">
                        {getHeaderText(orderData)}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setOrderData(null);
                        setOrderNumber('');
                        setEmail('');
                        setError('');
                      }}
                      className="text-green-600 hover:text-green-700 font-medium text-sm md:text-base"
                    >
                      Track Another Order
                    </button>
                  </div>

                  {/* Current Status Badge */}
                  <div className={`inline-block px-4 py-2 rounded-full font-semibold mb-6 ${orderStatusColor(orderData.status)}`}>
                    {orderStatusLabel(orderData.status)}
                  </div>

                  {/* Cancelled Message */}
                  {orderData.status === 'cancelled' && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800 font-medium">This order has been cancelled.</p>
                      {orderData.cancelled_reason && (
                        <p className="text-red-700 text-sm mt-1">Reason: {orderData.cancelled_reason}</p>
                      )}
                    </div>
                  )}

                  {/* Courier details */}
                  {orderData.tracking_number && (
                    <div className="mb-6 p-4 bg-green-50 rounded-lg text-sm text-green-800">
                      {orderData.courier_name && <p>Courier: {orderData.courier_name}</p>}
                      <p>Tracking Number: {orderData.tracking_number}</p>
                    </div>
                  )}

                  {/* Timeline (a cancelled order has no next steps) */}
                  {orderData.status !== 'cancelled' && (
                  <div className="space-y-6">
                    {getOrderTimeline(orderData).map((step, index, steps) => (
                      <div key={step.status} className="flex gap-4">
                        {/* Icon */}
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            step.completed 
                              ? 'bg-green-600 text-white' 
                              : 'bg-gray-200 text-gray-400'
                          }`}>
                            {step.completed ? (
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <div className="w-3 h-3 rounded-full bg-current"></div>
                            )}
                          </div>
                          {index < steps.length - 1 && (
                            <div className={`w-0.5 h-12 ${
                              step.completed ? 'bg-green-600' : 'bg-gray-200'
                            }`}></div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 pb-8">
                          <h3 className={`font-semibold text-lg ${
                            step.completed ? 'text-gray-900' : 'text-gray-400'
                          }`}>
                            {step.label}
                          </h3>
                          {step.date && (step.completed || step.dateOnly) && (
                            <p className="text-sm text-gray-600">
                              {step.dateOnly ? formatDate(step.date) : formatDateTime(step.date)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Items</h3>
                  <div className="space-y-4">
                    {orderData.items && orderData.items.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <img
                          src={item.product_image || PLACEHOLDER_IMAGE}
                          alt={item.product_name}
                          onError={showPlaceholder}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                          <p className="text-sm font-medium text-gray-900">{formatPrice(item.sale_price || item.mrp)} × {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="space-y-2">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>{formatPrice(orderData.subtotal)}</span>
                      </div>
                      {orderData.discount_amount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount</span>
                          <span>-{formatPrice(orderData.discount_amount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-600">
                        <span>Shipping</span>
                        <span>{orderData.shipping_charge > 0 ? formatPrice(orderData.shipping_charge) : 'Free'}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Tax (GST 18%)</span>
                        <span>{formatPrice(orderData.tax_amount)}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                        <span>Total</span>
                        <span>{formatPrice(orderData.total_amount)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Shipping Address</h3>
                  <div className="text-gray-700">
                    <p className="font-medium">{orderData.shipping_name}</p>
                    <p>{orderData.shipping_address}</p>
                    <p>{orderData.shipping_city}, {orderData.shipping_state} - {orderData.shipping_pin}</p>
                    <p className="mt-2">Phone: {orderData.shipping_phone}</p>
                  </div>
                </div>

                {/* Support */}
                <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Need Help?</h3>
                  <p className="text-gray-700 mb-4">
                    If you have any questions about your order, our customer support team is here to help.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => navigate('/contact')}
                      className="inline-block bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors text-center"
                    >
                      Contact Support
                    </button>
                    <button
                      onClick={() => navigate('/account/orders')}
                      className="inline-block border-2 border-green-600 text-green-600 px-6 py-2 rounded-lg hover:bg-green-50 transition-colors text-center"
                    >
                      View All Orders
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
