import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { vendorService } from '../../shared/services/vendorService';
import { useToast } from '../../shared/context/ToastContext';
import { orderStatusColor, orderStatusLabel } from '../../shared/constants/orderStatus';
import RevenueChart from '../../vendor/components/RevenueChart';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);
  const { showToast } = useToast();

  useEffect(() => {
    fetchStats();
  }, [period]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await vendorService.getDashboardStats(period);
      // Response structure: { success: true, stats: {...} }
      if (response && response.stats) {
        setStats(response.stats);
      } else {
        // Fallback for empty data
        setStats({
          orders: {},
          products: {},
          recent_orders: [],
          top_products: [],
          revenue_chart: []
        });
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      showToast(error.message || 'Failed to load dashboard statistics', 'error');
      // Set empty stats on error
      setStats({
        orders: {},
        products: {},
        recent_orders: [],
        top_products: [],
        revenue_chart: []
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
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

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Revenue */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Revenue</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {formatCurrency(stats?.orders?.total_revenue || 0)}
                  </dd>
                  {stats?.orders?.total_refunded > 0 && (
                    <dd className="text-xs text-red-600 mt-1">
                      Refunded: {formatCurrency(stats.orders.total_refunded)}
                    </dd>
                  )}
                  {stats?.orders?.pending_refunds > 0 && (
                    <dd className="text-xs text-orange-600">
                      Pending: {formatCurrency(stats.orders.pending_refunds)}
                    </dd>
                  )}
                </dl>
              </div>
            </div>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Orders</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {stats?.orders?.total_orders || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending Orders</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {stats?.orders?.pending_orders || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Total Products */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Products</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {stats?.products?.total_products || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Product Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Product Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Active</span>
                <span className="text-sm font-semibold text-green-600">
                  {stats?.products?.active_products || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Out of Stock</span>
                <span className="text-sm font-semibold text-red-600">
                  {stats?.products?.out_of_stock || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Low Stock</span>
                <span className="text-sm font-semibold text-yellow-600">
                  {stats?.products?.low_stock || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Order Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Delivered</span>
                <span className="text-sm font-semibold text-green-600">
                  {stats?.orders?.delivered_orders || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Pending</span>
                <span className="text-sm font-semibold text-yellow-600">
                  {stats?.orders?.pending_orders || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Cancelled</span>
                <span className="text-sm font-semibold text-red-600">
                  {stats?.orders?.cancelled_orders || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total</span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatCurrency(stats?.orders?.gross_revenue || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Delivered</span>
                <span className="text-sm font-semibold text-green-600">
                  {formatCurrency(stats?.orders?.delivered_revenue || 0)}
                </span>
              </div>
              {stats?.orders?.total_refunded > 0 && (
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-sm text-gray-600">Refunded</span>
                  <span className="text-sm font-semibold text-red-600">
                    -{formatCurrency(stats.orders.total_refunded)}
                  </span>
                </div>
              )}
              {stats?.orders?.pending_refunds > 0 && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Pending Refund</span>
                  <span className="text-sm font-semibold text-orange-600">
                    -{formatCurrency(stats.orders.pending_refunds)}
                  </span>
                </div>
              )}
              {(stats?.orders?.total_refunded > 0 || stats?.orders?.pending_refunds > 0) && (
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-sm text-gray-700 font-medium">Net Revenue</span>
                  <span className="text-sm font-bold text-green-700">
                    {formatCurrency(stats?.orders?.total_revenue || 0)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Revenue per day */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900">Revenue per day</h3>
          <p className="text-sm text-gray-500 mb-6">Paid orders, without cancelled ones</p>
          <RevenueChart data={stats?.revenue_chart || []} period={period} />
        </div>

        {/* Recent Orders & Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Recent Orders</h3>
              <Link to="/vendor/orders" className="text-sm text-green-600 hover:text-green-700 font-medium">
                View All →
              </Link>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {stats?.recent_orders?.map((order) => (
                  <Link
                    key={order.id}
                    to={`/vendor/orders/${order.id}`}
                    className="block hover:bg-gray-50 p-3 rounded-lg transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{order.order_number}</p>
                        <p className="text-sm text-gray-600">{order.customer_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(order.total_amount)}</p>
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${orderStatusColor(order.status)}`}>
                          {orderStatusLabel(order.status)}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(order.created_at)}</p>
                  </Link>
                ))}
                {(!stats?.recent_orders || stats.recent_orders.length === 0) && (
                  <p className="text-center text-gray-500 py-8">No recent orders</p>
                )}
              </div>
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Top Products</h3>
              <Link to="/vendor/products" className="text-sm text-green-600 hover:text-green-700 font-medium">
                View All →
              </Link>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {stats?.top_products?.map((product) => (
                  <div key={product.id} className="flex items-center space-x-4">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.total_sold} sold</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{formatCurrency(product.total_revenue)}</p>
                    </div>
                  </div>
                ))}
                {(!stats?.top_products || stats.top_products.length === 0) && (
                  <p className="text-center text-gray-500 py-8">No sales data yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
