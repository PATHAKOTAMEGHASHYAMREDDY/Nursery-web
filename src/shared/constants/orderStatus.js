/** One place for order status names and badge colours, used by the shop and the vendor pages */

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  paid: 'Paid',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  paid: 'bg-teal-100 text-teal-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const PAYMENT_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  success: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refund_pending: 'bg-orange-100 text-orange-800',
  refunded: 'bg-gray-100 text-gray-800',
};

const FALLBACK_COLOR = 'bg-gray-100 text-gray-800';

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** "refund_pending" -> "Refund pending" */
export const readableStatus = (status) => {
  const text = String(status || '').replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const orderStatusLabel = (status) => ORDER_STATUS_LABELS[status] || readableStatus(status);
export const orderStatusColor = (status) => STATUS_COLORS[status] || FALLBACK_COLOR;
export const paymentStatusColor = (status) => PAYMENT_COLORS[status] || FALLBACK_COLOR;
