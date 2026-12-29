import { Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Button from '../../shared/components/Button';
import Loader from '../../shared/components/Loader';
import PriceDisplay from '../../shared/components/PriceDisplay';
import { useWishlist } from '../../shared/hooks/useWishlist';
import { useCart } from '../../shared/hooks/useCart';
import { useToast } from '../../shared/hooks/useToast';
import { getOriginalPrice, getPrice, showPlaceholder, PLACEHOLDER_IMAGE } from '../../shared/utils/product';

const WishlistPage = () => {
  const { wishlistItems, wishlistCount, removeFromWishlist, loading } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const toast = useToast();

  const breadcrumbs = [
    { label: 'Wishlist' },
  ];

  const handleAddToCart = (item) => {
    if (isInCart(item.id)) {
      toast.showToast('Item already in cart', 'info');
      return;
    }
    
    // addToCart already shows toast internally
    addToCart(item, 1);
  };

  const handleRemove = (item) => {
    // removeFromWishlist already shows a toast internally
    removeFromWishlist(item.id);
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex justify-center items-center min-h-96">
          <Loader text="Loading wishlist..." />
        </div>
      </CustomerLayout>
    );
  }

  // Empty wishlist state
  if (wishlistCount === 0) {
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
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>

              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Your Wishlist is Empty
              </h2>
              <p className="text-gray-600 mb-8">
                Save your favorite items here and add them to your cart when you're ready.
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
              My Wishlist
              <span className="text-lg font-normal text-gray-600 ml-3">
                ({wishlistCount} {wishlistCount === 1 ? 'item' : 'items'})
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

          {/* Wishlist Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Product Image */}
                <Link to={`/products/${item.slug}`} className="block">
                  <div className="relative aspect-square bg-gray-100">
                    <img
                      src={item.image_url || PLACEHOLDER_IMAGE}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={showPlaceholder}
                    />
                    
                    {/* Remove Button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleRemove(item);
                      }}
                      className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md hover:bg-red-50 transition-colors"
                      title="Remove from wishlist"
                    >
                      <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
                      </svg>
                    </button>

                    {/* Stock Badge */}
                    {item.stock_quantity === 0 && (
                      <div className="absolute bottom-2 left-2">
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                </Link>

                {/* Product Details */}
                <div className="p-4">
                  <Link
                    to={`/products/${item.slug}`}
                    className="text-lg font-semibold text-gray-900 hover:text-green-600 line-clamp-2 mb-2"
                  >
                    {item.name}
                  </Link>

                  <div className="mb-3">
                    <PriceDisplay
                      price={getPrice(item)}
                      originalPrice={getOriginalPrice(item)}
                      size="md"
                      showDiscount={true}
                    />
                  </div>

                  {/* Add to Cart Button */}
                  <Button
                    onClick={() => handleAddToCart(item)}
                    disabled={item.stock_quantity === 0 || isInCart(item.id)}
                    variant={isInCart(item.id) ? 'outline' : 'primary'}
                    className="w-full"
                  >
                    {item.stock_quantity === 0
                      ? 'Out of Stock'
                      : isInCart(item.id)
                      ? 'In Cart'
                      : 'Add to Cart'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default WishlistPage;
