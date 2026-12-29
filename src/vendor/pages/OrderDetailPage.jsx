import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getVendorOrder, updateOrderStatus, updateShippingInfo, completeRefund } from '../../shared/services/vendorService';
import { useToast } from '../../shared/context/ToastContext';
import { orderStatusColor, orderStatusLabel, readableStatus } from '../../shared/constants/orderStatus';
import { toDateInputValue } from '../../shared/utils/formatters';

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [shippingInfo, setShippingInfo] = useState({ courier_name: '', tracking_number: '', expected_delivery_date: '' });
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await getVendorOrder(id);
      setOrder(response.order);
    } catch (error) {
      console.error('Failed to fetch order:', error);
      showToast(error.message || 'Failed to load order details', 'error');
      navigate('/vendor/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!newStatus) return;

    try {
      setUpdating(true);
      await updateOrderStatus(
        id,
        newStatus,
        statusNotes,
        newStatus === 'shipped' && deliveryDate ? deliveryDate : undefined
      );
      showToast('Order status updated successfully', 'success');
      setShowStatusModal(false);
      setNewStatus('');
      setStatusNotes('');
      fetchOrder();
    } catch (error) {
      console.error('Failed to update status:', error);
      showToast(error.message || 'Failed to update order status', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleShippingUpdate = async (e) => {
    e.preventDefault();
    if (!shippingInfo.courier_name.trim() || !shippingInfo.tracking_number.trim()) {
      showToast('Please fill in all shipping details', 'error');
      return;
    }

    try {
      setUpdating(true);
      await updateShippingInfo(id, {
        ...shippingInfo,
        expected_delivery_date: shippingInfo.expected_delivery_date || undefined,
      });
      showToast('Shipping info updated successfully', 'success');
      setShowShippingModal(false);
      fetchOrder();
    } catch (error) {
      console.error('Failed to update shipping info:', error);
      showToast(error.message || 'Failed to update shipping information', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const openStatusModal = () => {
    setNewStatus('');
    setStatusNotes('');
    setDeliveryDate(toDateInputValue(order.expected_delivery_date));
    setShowStatusModal(true);
  };

  const openShippingModal = () => {
    setShippingInfo({
      courier_name: order.courier_name || '',
      tracking_number: order.tracking_number || '',
      expected_delivery_date: toDateInputValue(order.expected_delivery_date),
    });
    setShowShippingModal(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Order not found</h2>
      </div>
    );
  }

  const allowedStatuses = order.allowed_statuses || [];
  const canChangeStatus = allowedStatuses.length > 0;
  const canEditShipping = order.status === 'shipped' || allowedStatuses.includes('shipped');

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <button
                onClick={() => navigate('/vendor/orders')}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900 break-all min-w-0">Order {order.order_number}</h1>
              <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${orderStatusColor(order.status)}`}>
                {orderStatusLabel(order.status)}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">Placed on {formatDate(order.created_at)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-shrink-0">
            <button
              onClick={openShippingModal}
              disabled={!canEditShipping}
              className={`px-4 py-2 border border-gray-300 rounded-md text-sm font-medium ${
                !canEditShipping
                  ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                  : 'text-gray-700 bg-white hover:bg-gray-50 cursor-pointer'
              }`}
            >
              Update Shipping
            </button>
            <button
              onClick={openStatusModal}
              disabled={!canChangeStatus}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                !canChangeStatus
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 cursor-pointer'
              }`}
            >
              Update Status
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 min-w-0">
            {/* Order Items */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Order Items</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 pb-4 border-b border-gray-200 last:border-0 last:pb-0">
                      {item.product_image ? (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 break-words sm:truncate">{item.product_name}</p>
                        <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                        <p className="text-sm text-gray-500">Unit Price: {formatCurrency(item.sale_price || item.mrp)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.subtotal)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="mt-6 pt-6 border-t border-gray-200 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discount_amount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Discount {order.coupon_code && `(${order.coupon_code})`}
                      </span>
                      <span className="text-green-600">-{formatCurrency(order.discount_amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="text-gray-900">{formatCurrency(order.shipping_charge)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax (GST 18%)</span>
                    <span className="text-gray-900">{formatCurrency(order.tax_amount)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200">
                    <span className="text-gray-900">Total</span>
                    <span className="text-gray-900">{formatCurrency(order.total_amount)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Status History */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Status History</h2>
              </div>
              <div className="p-6">
                <div className="flow-root">
                  <ul className="-mb-8">
                    {order.status_history.map((history, idx) => (
                      <li key={history.id}>
                        <div className="relative pb-8">
                          {idx < order.status_history.length - 1 && (
                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" />
                          )}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${orderStatusColor(history.status)}`}>
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </span>
                            </div>
                            <div className="min-w-0 flex-1 pt-1.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                              <div>
                                <p className="text-sm text-gray-900 font-medium">
                                  {orderStatusLabel(history.status)}
                                </p>
                                {history.notes && (
                                  <p className="text-sm text-gray-500 mt-1">{history.notes}</p>
                                )}
                              </div>
                              <div className="sm:text-right text-sm sm:whitespace-nowrap text-gray-500">
                                <p>{formatDate(history.created_at)}</p>
                                {history.changed_by_name && (
                                  <p className="text-xs mt-1">by {history.changed_by_name}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Customer Info */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Customer</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Name</p>
                  <p className="text-gray-900 font-medium">{order.customer_name}</p>
                </div>
                <div>
                  <p className="text-gray-500">Email</p>
                  <p className="text-gray-900 break-all">{order.customer_email}</p>
                </div>
                {order.customer_phone && (
                  <div>
                    <p className="text-gray-500">Phone</p>
                    <p className="text-gray-900">{order.customer_phone}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Shipping Address</h3>
              <div className="space-y-1 text-sm text-gray-900">
                <p className="font-medium">{order.shipping_name}</p>
                <p>{order.shipping_address}</p>
                <p>{order.shipping_city}, {order.shipping_state}</p>
                <p>PIN: {order.shipping_pin}</p>
                <p className="pt-2 border-t border-gray-200 mt-2">Phone: {order.shipping_phone}</p>
              </div>
            </div>

            {/* Shipping Info */}
            {(order.courier_name || order.tracking_number || order.expected_delivery_date) && (
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Shipping Information</h3>
                <div className="space-y-3 text-sm">
                  {order.courier_name && (
                    <div>
                      <p className="text-gray-500">Courier</p>
                      <p className="text-gray-900 font-medium">{order.courier_name}</p>
                    </div>
                  )}
                  {order.tracking_number && (
                    <div>
                      <p className="text-gray-500">Tracking Number</p>
                      <p className="text-gray-900 font-mono">{order.tracking_number}</p>
                    </div>
                  )}
                  {order.expected_delivery_date && (
                    <div>
                      <p className="text-gray-500">Expected Delivery</p>
                      <p className="text-gray-900">
                        {new Date(order.expected_delivery_date).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Payment Info */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Payment</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className={`font-medium ${order.payment_status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {readableStatus(order.payment_status)}
                  </p>
                </div>
              </div>
            </div>

            {/* Refund Info - Show if order is cancelled with refund */}
            {order.status === 'cancelled' && order.refund_status && (
              <div className="bg-red-50 border border-red-200 shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-red-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Refund Information
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-600">Refund Status</p>
                    <p className={`font-semibold ${order.refund_status === 'completed' ? 'text-green-600' : 'text-orange-600'}`}>
                      {order.refund_status === 'pending' ? 'Refund Pending' : 'Refund Completed'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Refund Amount</p>
                    <p className="text-red-900 font-bold text-lg">{formatCurrency(order.refund_amount)}</p>
                  </div>
                  {order.refund_reason && (
                    <div>
                      <p className="text-gray-600">Reason</p>
                      <p className="text-gray-900">{order.refund_reason}</p>
                    </div>
                  )}
                  {order.refund_initiated_at && (
                    <div>
                      <p className="text-gray-600">Initiated At</p>
                      <p className="text-gray-900">{formatDate(order.refund_initiated_at)}</p>
                    </div>
                  )}
                  {order.refund_completed_at && (
                    <div>
                      <p className="text-gray-600">Completed At</p>
                      <p className="text-gray-900">{formatDate(order.refund_completed_at)}</p>
                    </div>
                  )}
                  {order.refund_notes && (
                    <div>
                      <p className="text-gray-600">Notes</p>
                      <p className="text-gray-900">{order.refund_notes}</p>
                    </div>
                  )}
                </div>
                
                {/* Mark Refund Complete Button */}
                {order.refund_status === 'pending' && (
                  <button
                    onClick={async () => {
                      if (!confirm('Have you processed the refund to the customer? This action cannot be undone.')) return;
                      
                      try {
                        setUpdating(true);
                        await completeRefund(id, 'Refund processed by vendor');
                        showToast('Refund marked as completed', 'success');
                        fetchOrder();
                      } catch (error) {
                        console.error('Failed to complete refund:', error);
                        showToast(error.message || 'Failed to complete refund', 'error');
                      } finally {
                        setUpdating(false);
                      }
                    }}
                    disabled={updating}
                    className="mt-4 w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                  >
                    {updating ? 'Processing...' : 'Mark Refund as Completed'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Update Order Status</h3>
            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  required
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                >
                  <option value="">Select status...</option>
                  {/* The backend says which steps are possible from here */}
                  {allowedStatuses.map((status) => (
                    <option key={status} value={status}>{orderStatusLabel(status)}</option>
                  ))}
                </select>
              </div>
              {newStatus === 'shipped' && (
                <div>
                  <label htmlFor="status-delivery-date" className="block text-sm font-medium text-gray-700 mb-1">
                    Expected Delivery Date (Optional)
                  </label>
                  <input
                    id="status-delivery-date"
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                  placeholder="Add any notes about this status change..."
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shipping Update Modal */}
      {showShippingModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Update Shipping Information</h3>
            <form onSubmit={handleShippingUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Courier Name
                </label>
                <input
                  type="text"
                  value={shippingInfo.courier_name}
                  onChange={(e) => setShippingInfo(prev => ({ ...prev, courier_name: e.target.value }))}
                  required
                  placeholder="e.g., Blue Dart, DTDC, Delhivery"
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking Number
                </label>
                <input
                  type="text"
                  value={shippingInfo.tracking_number}
                  onChange={(e) => setShippingInfo(prev => ({ ...prev, tracking_number: e.target.value }))}
                  required
                  placeholder="Enter tracking number"
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                />
              </div>
              <div>
                <label htmlFor="shipping-delivery-date" className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Delivery Date (Optional)
                </label>
                <input
                  id="shipping-delivery-date"
                  type="date"
                  value={shippingInfo.expected_delivery_date}
                  onChange={(e) => setShippingInfo(prev => ({ ...prev, expected_delivery_date: e.target.value }))}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowShippingModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Update Shipping'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
