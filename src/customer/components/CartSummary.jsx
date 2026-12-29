import { Link } from 'react-router-dom';
import Button from '../../shared/components/Button';
import { useCart } from '../../shared/hooks/useCart';
import { formatCurrency } from '../../shared/utils/formatters';
import { pluralize } from '../../shared/utils/product';

const CartSummary = () => {
  const { subtotal, cartCount } = useCart();

  const tax = subtotal * 0.18; // 18% GST
  const total = subtotal + tax;

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

      {/* Price Breakdown */}
      <div className="space-y-3 mb-6 pb-6 border-b">
        <div className="flex justify-between text-gray-700">
          <span>Subtotal ({pluralize(cartCount, 'item')})</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>

        <div className="flex justify-between text-gray-700">
          <span>Tax (GST 18%)</span>
          <span>{formatCurrency(tax)}</span>
        </div>

        <div className="flex justify-between text-gray-700">
          <span>Shipping</span>
          <span className="text-sm text-gray-500">Added at checkout</span>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-lg font-bold text-gray-900">Total</span>
        <span className="text-2xl font-bold text-green-600">
          {formatCurrency(total)}
        </span>
      </div>

      {/* Checkout Button */}
      <Link to="/checkout">
        <Button variant="primary" className="w-full py-4 text-lg mb-3">
          Proceed to Checkout
        </Button>
      </Link>

      <Link to="/products">
        <Button variant="outline" className="w-full">
          Continue Shopping
        </Button>
      </Link>

      {/* Additional Info */}
      <div className="mt-6 space-y-2 text-sm text-gray-600">
        <div className="flex items-start gap-2">
          <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span>Secure payment options</span>
        </div>
      </div>
    </div>
  );
};

export default CartSummary;
