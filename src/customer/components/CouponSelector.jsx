import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getActiveCoupons, validateCoupon } from '../../shared/services/couponService';
import { formatCurrency, formatDate } from '../../shared/utils/formatters';
import { pluralize } from '../../shared/utils/product';
import Button from '../../shared/components/Button';

const CouponSelector = ({ orderAmount, onApplyCoupon, appliedCoupon }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (dropdownOpen) {
      fetchActiveCoupons();
    }
  }, [dropdownOpen]);

  const fetchActiveCoupons = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getActiveCoupons();
      const couponList = Array.isArray(response?.data) ? response.data : [];
      setCoupons(couponList);
    } catch (err) {
      console.error('Error fetching coupons:', err);
      setError('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCoupon = async (code) => {
    if (!code || !orderAmount) return;

    setApplying(true);
    setError('');

    try {
      const response = await validateCoupon({
        code: code,
        orderAmount: orderAmount
      });

      if (response?.data) {
        onApplyCoupon({
          code: response.data.code,
          discount_amount: response.data.discount_amount,
          discount_type: response.data.discount_type,
          discount_value: response.data.discount_value
        });
        setManualCode('');
        setDropdownOpen(false);
      }
    } catch (err) {
      console.error('Error applying coupon:', err);
      setError(err.message || 'Invalid coupon code');
    } finally {
      setApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    onApplyCoupon(null);
    setManualCode('');
    setError('');
  };

  const formatDiscount = (coupon) => {
    if (coupon.discount_type === 'percentage') {
      return `${Number(coupon.discount_value)}% OFF${coupon.max_discount ? ` (Max ${formatCurrency(coupon.max_discount)})` : ''}`;
    }
    return `${formatCurrency(coupon.discount_value)} OFF`;
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <h3 className="text-base font-semibold text-gray-900">Apply Coupon</h3>
        </div>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="text-green-600 hover:text-green-700 font-medium text-sm"
        >
          {dropdownOpen ? 'Hide' : 'View All'}
        </button>
      </div>

      {/* Applied Coupon Display */}
      {appliedCoupon && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-green-700">{appliedCoupon.code}</span>
                <span className="text-sm text-green-600">Applied!</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                You saved {formatCurrency(appliedCoupon.discount_amount)}
              </p>
            </div>
            <button
              onClick={handleRemoveCoupon}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Manual Code Entry */}
      {!appliedCoupon && (
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value.toUpperCase());
              setError('');
            }}
            placeholder="Enter coupon code"
            className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 font-mono"
            disabled={applying}
          />
          <Button
            onClick={() => handleApplyCoupon(manualCode)}
            variant="primary"
            size="sm"
            disabled={!manualCode || applying}
          >
            {applying ? 'Applying...' : 'Apply'}
          </Button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-2 mb-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Dropdown with available coupons */}
      {dropdownOpen && (
        <div className="border-t pt-3">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Available Coupons</h4>
          
          {loading ? (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
              <p className="text-sm text-gray-500 mt-2">Loading coupons...</p>
            </div>
          ) : coupons.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500">No active coupons available</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {coupons.map((coupon) => {
                const isEligible = orderAmount >= Number(coupon.min_order_value || 0);
                const isLimitReached = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;

                return (
                  <div
                    key={coupon.id}
                    className={`border rounded-lg p-3 ${
                      isEligible && !isLimitReached
                        ? 'border-green-200 bg-green-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-gray-900 bg-white px-2 py-1 rounded border border-dashed border-gray-400">
                            {coupon.code}
                          </span>
                          <span className="text-sm font-semibold text-green-600">
                            {formatDiscount(coupon)}
                          </span>
                        </div>
                        
                        {coupon.description && (
                          <p className="text-xs text-gray-600 mb-2">{coupon.description}</p>
                        )}
                        
                        <div className="text-xs text-gray-500 space-y-1">
                          {coupon.min_order_value > 0 && (
                            <p>Min. order: {formatCurrency(coupon.min_order_value)}</p>
                          )}
                          {coupon.usage_limit && (
                            <p>
                              {pluralize(coupon.usage_limit - coupon.used_count, 'use')} left
                            </p>
                          )}
                          <p>Valid till: {formatDate(coupon.valid_to)}</p>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => handleApplyCoupon(coupon.code)}
                        variant={isEligible && !isLimitReached ? 'primary' : 'outline'}
                        size="sm"
                        disabled={!isEligible || !!isLimitReached || applying || !!appliedCoupon}
                      >
                        {appliedCoupon?.code === coupon.code
                          ? 'Applied'
                          : !isEligible
                          ? 'Not Eligible'
                          : isLimitReached
                          ? 'Limit Reached'
                          : 'Apply'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

CouponSelector.propTypes = {
  orderAmount: PropTypes.number.isRequired,
  onApplyCoupon: PropTypes.func.isRequired,
  appliedCoupon: PropTypes.shape({
    code: PropTypes.string,
    discount_amount: PropTypes.number,
    discount_type: PropTypes.string,
    discount_value: PropTypes.number
  })
};

export default CouponSelector;
