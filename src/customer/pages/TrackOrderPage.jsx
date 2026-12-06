import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Button from '../../shared/components/Button';
import Input from '../../shared/components/Input';
import { orderService } from '../../shared/services/orderService';
import { useToast } from '../../shared/context/ToastContext';

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState('');
  
  const { showToast } = useToast();
  const navigate = useNavigate();

  const getOrderTimeline = (order) => {
    const timeline = [
      {
        status: 'pending',
        label: 'Order Placed',
        date: order.ordered_at,
        completed: ['pending', 'confirmed', 'paid', 'shipped', 'delivered'].includes(order.status),
      },
      {
        status: 'confirmed',
        label: 'Order Confirmed',
        date: order.confirmed_at,
        completed: ['confirmed', 'paid', 'shipped', 'delivered'].includes(order.status),
      },
      {
        status: 'paid',
        label: 'Payment Completed',
        date: order.payment_completed_at,
        completed: ['paid', 'shipped', 'delivered'].includes(order.status),
      },
      {
        status: 'shipped',
        label: 'Shipped',
        date: order.shipped_at,
        completed: ['shipped', 'delivered'].includes(order.status),
      },
      {
        status: 'delivered',
        label: 'Expected Delivery',
        date: order.expected_delivery_date || order.shipped_at,
        completed: order.status === 'delivered',
      },
    ];

    return timeline;
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { text: 'Order Placed', color: 'bg-blue-100 text-blue-800' },
      confirmed: { text: 'Order Confirmed', color: 'bg-blue-100 text-blue-800' },
      paid: { text: 'Payment Completed', color: 'bg-green-100 text-green-800' },
      shipped: { text: 'Shipped', color: 'bg-purple-100 text-purple-800' },
      delivered: { text: 'Delivered', color: 'bg-green-100 text-green-800' },
      cancelled: { text: 'Cancelled', color: 'bg-red-100 text-red-800' },
    };

    return badges[status] || badges.pending;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await orderService.trackOrder(orderNumber, email);
      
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
        <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Track Your Order</h1>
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
                    label="Order Number *"
                    name="orderNumber"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    required
                    placeholder="e.g., ORD1733832045123"
                    error={error}
                  />

                  <Input
                    label="Email Address *"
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
                        {orderData.expected_delivery_date 
                          ? `Expected delivery: ${formatDate(orderData.expected_delivery_date)}`
                          : orderData.status === 'delivered'
                          ? 'Delivered'
                          : 'Processing your order'}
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
                  <div className={`inline-block px-4 py-2 rounded-full font-semibold mb-6 ${getStatusBadge(orderData.status).color}`}>
                    {getStatusBadge(orderData.status).text}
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

                  {/* Timeline */}
                  <div className="space-y-6">
                    {getOrderTimeline(orderData).map((step, index) => (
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
                          {index < getOrderTimeline(orderData).length - 1 && (
                            <div className={`w-0.5 h-12 ${
                              step.completed ? 'bg-green-600' : 'bg-gray-200'
                            }`}></div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 pb-8">
                          <h3 className={`font-semibold ${
                            step.completed ? 'text-gray-900' : 'text-gray-400'
                          }`}>
                            {step.label}
                          </h3>
                          {step.date && (
                            <p className={`text-sm ${
                              step.completed ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              {formatDate(step.date)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Items</h3>
                  <div className="space-y-4">
                    {orderData.items && orderData.items.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        {item.product_image && (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                            className="w-16 h-16 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                          <p className="text-sm font-medium text-gray-900">₹{item.sale_price} × {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="space-y-2">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>₹{orderData.subtotal}</span>
                      </div>
                      {orderData.discount_amount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount</span>
                          <span>-₹{orderData.discount_amount}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-600">
                        <span>Shipping</span>
                        <span>₹{orderData.shipping_charge}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                        <span>Total</span>
                        <span>₹{orderData.total_amount}</span>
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
