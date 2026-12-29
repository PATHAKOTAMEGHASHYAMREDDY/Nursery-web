import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useToast } from '../../../shared/context/ToastContext';
import { orderService } from '../../../shared/services/orderService';
import { reviewService } from '../../../shared/services/reviewService';
import { formatDate, formatPrice } from '../../../shared/utils/formatters';
import { showPlaceholder, PLACEHOLDER_IMAGE } from '../../../shared/utils/product';
import { orderStatusColor, orderStatusLabel, readableStatus } from '../../../shared/constants/orderStatus';
import ReviewModal from '../../components/ReviewModal';

const orderTimeline = [
  { status: 'pending', label: 'Order Placed', icon: '📝' },
  { status: 'confirmed', label: 'Confirmed', icon: '✓' },
  { status: 'paid', label: 'Payment Completed', icon: '💳' },
  { status: 'shipped', label: 'Shipped', icon: '🚚' },
  { status: 'delivered', label: 'Delivered', icon: '✓' }
];

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewedProducts, setReviewedProducts] = useState(new Set());

  useEffect(() => {
    fetchOrderDetail();
  }, [orderId]);

  useEffect(() => {
    // Fetch user's reviews for products in this order
    if (order?.items && order.status === 'delivered') {
      checkExistingReviews();
    }
  }, [order]);

  const checkExistingReviews = async () => {
    try {
      // Read every page of reviews, not only the first
      const myReviews = [];
      let page = 1;
      let pages = 1;
      do {
        const response = await reviewService.getMyReviews({ page, limit: 100 });
        myReviews.push(...(response.reviews || []));
        pages = response.pagination?.pages || 1;
        page += 1;
      } while (page <= pages);
      
      // Create a set of product IDs that have been reviewed
      const reviewedIds = new Set(
        myReviews.map(review => review.product_id)
      );
      
      setReviewedProducts(reviewedIds);
    } catch (error) {
      console.error('Failed to check existing reviews:', error);
    }
  };

  const fetchOrderDetail = async () => {
    setLoading(true);
    try {
      const response = await orderService.getOrderById(orderId);
      setOrder(response.order);
    } catch (error) {
      showToast(error.message || 'Failed to load order details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTimelineStatus = (status) => {
    const statusIndex = orderTimeline.findIndex(t => t.status === status);
    return statusIndex;
  };

  const handleWriteReview = (item) => {
    setSelectedProduct({
      id: item.product_id,
      name: item.product_name,
      image: item.product_image
    });
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (reviewData) => {
    setSubmittingReview(true);
    try {
      await reviewService.submitReview(reviewData);
      showToast('Review submitted successfully! It will be visible after approval.', 'success');
      
      // Add product to reviewed list
      setReviewedProducts(prev => new Set([...prev, reviewData.product_id]));
      
      setReviewModalOpen(false);
      setSelectedProduct(null);
    } catch (error) {
      showToast(error.message || 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded"></div>
            <div className="h-6 bg-gray-200 rounded"></div>
            <div className="h-6 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Order not found</h3>
        <Link to="/account/orders" className="text-green-600 hover:text-green-700">
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStatusIndex = getTimelineStatus(order.status);

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Link to="/account/orders" className="text-green-600 hover:text-green-700 text-sm font-medium mb-2 inline-block">
          ← Back to Orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order #{order.order_number}</h1>
            <p className="text-gray-600 mt-1">
              Placed on {formatDate(order.created_at, { month: 'long', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <span className={`self-start sm:self-auto px-4 py-1.5 rounded-full text-sm font-medium ${orderStatusColor(order.status)}`}>
            {orderStatusLabel(order.status)}
          </span>
        </div>
      </div>

      {order.status === 'cancelled' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800 font-medium">This order has been cancelled.</p>
          {order.cancelled_reason && (
            <p className="text-red-700 text-sm mt-1">Reason: {order.cancelled_reason}</p>
          )}
        </div>
      )}

      {/* Order Timeline */}
      {order.status !== 'cancelled' && (
        <div className="bg-white rounded-lg border border-gray-200 px-3 py-5 sm:p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6 px-1 sm:px-0">Order Tracking</h2>
          
          {/* Expected Delivery Date */}
          {order.expected_delivery_date && order.status === 'shipped' && (
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-blue-900">Expected Delivery</p>
                  <p className="text-sm text-blue-700">
                    {formatDate(order.expected_delivery_date, { weekday: 'long', month: 'long' })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tracking Information */}
          {order.tracking_number && (
            <div className="mb-6 p-4 bg-green-50 rounded-lg">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-green-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-900 mb-1">Tracking Information</p>
                  <p className="text-sm text-green-700">
                    <span className="font-medium">Courier:</span> {order.courier_name}
                  </p>
                  <p className="text-sm text-green-700">
                    <span className="font-medium">Tracking Number:</span> {order.tracking_number}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200">
              <div
                className="h-full bg-green-600 transition-all duration-500"
                style={{ width: `${(currentStatusIndex / (orderTimeline.length - 1)) * 100}%` }}
              ></div>
            </div>
            <div className="relative flex justify-between">
              {orderTimeline.map((step, index) => {
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;
                return (
                  <div key={step.status} className="flex flex-col items-center">
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-lg mb-2 transition-colors ${
                        isCompleted
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-400'
                      } ${isCurrent ? 'ring-4 ring-green-100' : ''}`}
                    >
                      {step.icon}
                    </div>
                    <p className={`text-[10px] sm:text-xs font-medium text-center max-w-[52px] sm:max-w-[80px] ${
                      isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Order Items */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h2>
        <div className="space-y-4">
          {order.items && order.items.map((item, index) => (
            <div key={item.id || `item-${index}`} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                <img
                  src={item.product_image || PLACEHOLDER_IMAGE}
                  alt={item.product_name}
                  onError={showPlaceholder}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900">{item.product_name}</h3>
                <p className="text-sm text-gray-600 mt-1">Quantity: {item.quantity}</p>
                {item.variant_name && (
                  <p className="text-sm text-gray-600">Variant: {item.variant_name}</p>
                )}
                {order.status === 'delivered' && (
                  reviewedProducts.has(item.product_id) ? (
                    <div className="mt-2 inline-flex items-center gap-1 text-sm text-green-600 font-medium">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Review Submitted
                    </div>
                  ) : (
                    <button
                      onClick={() => handleWriteReview(item)}
                      className="mt-2 text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      Write a Review
                    </button>
                  )
                )}
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">{formatPrice(item.sale_price || item.mrp)}</p>
                <p className="text-sm text-gray-600">each</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary & Address */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Shipping Address */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
          <div className="text-gray-600 space-y-1">
            <p className="font-medium text-gray-900">{order.shipping_name}</p>
            <p>{order.shipping_address}</p>
            <p>{order.shipping_city}, {order.shipping_state} - {order.shipping_pin}</p>
            <p className="pt-2">Phone: {order.shipping_phone}</p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatPrice(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>{order.shipping_charge > 0 ? formatPrice(order.shipping_charge) : 'Free'}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax (GST 18%)</span>
              <span>{formatPrice(order.tax_amount)}</span>
            </div>
            <div className="pt-3 border-t border-gray-200 flex justify-between text-lg font-bold text-gray-900">
              <span>Total</span>
              <span>{formatPrice(order.total_amount)}</span>
            </div>
          </div>

          {/* Payment Info */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Payment Information</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p>Method: {(order.payment_method || '-').toUpperCase()}</p>
              <p>Status: {readableStatus(order.payment_status)}</p>
              {order.razorpay_payment_id && (
                <p className="text-xs text-gray-500 mt-2">Payment ID: {order.razorpay_payment_id}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-6 bg-green-50 rounded-lg border border-green-200 p-6">
        <h3 className="text-sm font-medium text-green-900 mb-2">Need Help?</h3>
        <p className="text-sm text-green-700 mb-4">
          If you have any questions about your order, please contact our support team.
        </p>
        <div className="flex gap-3">
          <Link
            to="/contact"
            state={{ subject: `Order #${order.order_number}` }}
            className="px-4 py-2 bg-white border border-green-300 text-green-700 rounded-lg text-sm font-medium hover:bg-green-50 transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>

      {/* Review Modal */}
      {reviewModalOpen && selectedProduct && (
        <ReviewModal
          product={selectedProduct}
          onSubmit={handleSubmitReview}
          onClose={() => {
            setReviewModalOpen(false);
            setSelectedProduct(null);
          }}
          isSubmitting={submittingReview}
        />
      )}
    </div>
  );
}
