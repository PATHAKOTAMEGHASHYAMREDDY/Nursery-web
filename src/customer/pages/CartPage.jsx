import { Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import CartItem from '../components/CartItem';
import CartSummary from '../components/CartSummary';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Button from '../../shared/components/Button';
import { useCart } from '../../shared/hooks/useCart';

const CartPage = () => {
  const { cartItems, loading, cartCount } = useCart();

  const breadcrumbs = [
    { label: 'Shopping Cart' },
  ];

  if (loading) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading cart...</p>
            </div>
          </div>
        </div>
      </CustomerLayout>
    );
  }

  // Empty cart state
  if (cartCount === 0) {
    return (
      <CustomerLayout>
        <div className="bg-gray-50 min-h-screen">
          <div className="container mx-auto px-4 py-8">
            <Breadcrumbs items={breadcrumbs} />

            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <svg
                className="w-32 h-32 mx-auto text-gray-300 mb-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>

              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Your Cart is Empty
              </h2>
              <p className="text-gray-600 mb-8">
                Looks like you haven't added anything to your cart yet.
              </p>

              <Link to="/products">
                <Button variant="primary" className="px-8 py-3">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={breadcrumbs} />

          {/* Page Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Shopping Cart
              <span className="text-lg font-normal text-gray-600 ml-3">
                ({cartCount} {cartCount === 1 ? 'item' : 'items'})
              </span>
            </h1>

            <Link
              to="/products"
              className="text-green-600 hover:text-green-700 font-semibold flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Continue Shopping
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems?.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <CartSummary />
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default CartPage;
