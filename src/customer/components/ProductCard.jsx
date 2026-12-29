import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useState } from 'react';
import QuickViewModal from './QuickViewModal';
import PriceDisplay from '../../shared/components/PriceDisplay';
import RatingStars from '../../shared/components/RatingStars';
import StockBadge from '../../shared/components/StockBadge';
import { useCart } from '../../shared/hooks/useCart';
import { useWishlist } from '../../shared/hooks/useWishlist';
import { useToast } from '../../shared/hooks/useToast';
import {
  getDiscountPercent,
  getOriginalPrice,
  getPrice,
  PLACEHOLDER_IMAGE,
} from '../../shared/utils/product';

const ProductCard = ({ product }) => {
  const [imageError, setImageError] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();

  const isOutOfStock = !product.stock_quantity;
  const discountPercent = getDiscountPercent(product);
  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      showToast('Product is out of stock', 'error');
      return;
    }

    setIsAddingToCart(true);
    // addToCart shows its own message
    await addToCart(product, 1);
    setIsAddingToCart(false);
  };

  const getImageUrl = () => {
    if (imageError) {
      return PLACEHOLDER_IMAGE;
    }
    return product.image_url || product.images?.[0]?.image_url || PLACEHOLDER_IMAGE;
  };

  return (
    <>
    <Link
      to={`/products/${product.slug}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`flex flex-col h-full bg-white rounded-2xl ring-1 overflow-hidden transition-all duration-300 ${
        isHovered ? 'shadow-xl -translate-y-1 ring-primary-300' : 'shadow-sm ring-border-light'
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-cream-200 overflow-hidden">
        <img
          src={getImageUrl()}
          alt={product.name}
          onError={() => setImageError(true)}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-105' : ''}`}
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          {discountPercent > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // toggleWishlist already shows toast internally
            toggleWishlist(product);
          }}
          className={`absolute top-2 right-2 p-2.5 rounded-full shadow-md transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${
            inWishlist 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-white hover:bg-cream-100'
          }`}
          title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg 
            className={`w-6 h-6 ${inWishlist ? 'text-white' : 'text-text-muted'}`} 
            fill={inWishlist ? 'currentColor' : 'none'} 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>

        {/* Quick View on Hover */}
        <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-4 transition-opacity focus-within:opacity-100 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewOpen(true);
            }}
            className="w-full text-white text-sm font-semibold"
          >
            Quick View
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        {/* Category */}
        {product.category_name && (
          <p className="text-[11px] font-medium text-text-muted uppercase tracking-wider mb-1">
            {product.category_name}
          </p>
        )}

        {/* Product Name */}
        <h3 className={`text-sm sm:text-base font-semibold text-text mb-1.5 line-clamp-2 transition-colors ${
          isHovered ? 'text-primary-500' : ''
        }`}>
          {product.name}
        </h3>

        {/* Rating */}
        <div className="mb-2">
          <RatingStars
            rating={product.average_rating || 0}
            size="sm"
            showCount
            count={product.review_count || 0}
          />
        </div>

        {/* Price */}
        <div className="mb-3">
          <PriceDisplay
            price={getPrice(product)}
            originalPrice={getOriginalPrice(product)}
            size="md"
            showDiscount={false}
          />
        </div>

        {/* Stock Status */}
        <div className="mb-3">
          <StockBadge stock={product.stock_quantity || 0} size="sm" showQuantity={true} />
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAddingToCart}
          className={`mt-auto w-full py-2.5 px-2 sm:px-4 rounded-full text-sm sm:text-base font-semibold transition-colors min-h-[44px] flex items-center justify-center ${
            isOutOfStock
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : isAddingToCart
              ? 'bg-primary-400 text-white cursor-wait'
              : 'bg-primary-500 text-white hover:bg-primary-600'
          }`}
        >
          {isAddingToCart ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Adding...
            </span>
          ) : isOutOfStock ? (
            'Out of Stock'
          ) : (
            <span className="flex items-center justify-center gap-2">
              <svg className="hidden sm:block w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              Add to Cart
            </span>
          )}
        </button>
      </div>
    </Link>
    {quickViewOpen && <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />}
    </>
  );
};

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    slug: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    mrp: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    sale_price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    image_url: PropTypes.string,
    images: PropTypes.array,
    category_name: PropTypes.string,
    average_rating: PropTypes.number,
    review_count: PropTypes.number,
    stock_quantity: PropTypes.number,
  }).isRequired,
};

export default ProductCard;
