import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import QuantitySelector from './QuantitySelector';
import PriceDisplay from '../../shared/components/PriceDisplay';
import { useCart } from '../../shared/hooks/useCart';
import ConfirmModal from '../../shared/components/ConfirmModal';
import { useConfirm } from '../../shared/hooks/useConfirm';
import { formatCurrency } from '../../shared/utils/formatters';
import { getOriginalPrice, getPrice, showPlaceholder, PLACEHOLDER_IMAGE } from '../../shared/utils/product';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { confirmState, confirm } = useConfirm();

  // Wait until the customer stops clicking, then save the last quantity once
  const pendingQuantity = useRef(null);
  const timer = useRef(null);
  const [selectorKey, setSelectorKey] = useState(0);

  const saveQuantity = async () => {
    clearTimeout(timer.current);
    const quantity = pendingQuantity.current;
    pendingQuantity.current = null;
    if (quantity === null || quantity === item.quantity) return;

    setUpdating(true);
    const saved = await updateQuantity(item.id, quantity);
    setUpdating(false);
    // Not saved (for example not enough stock): show the real quantity again
    if (!saved) setSelectorKey((key) => key + 1);
  };

  const saveLatest = useRef(saveQuantity);
  useEffect(() => {
    saveLatest.current = saveQuantity;
  });

  // Leaving the page must not lose the last change
  useEffect(() => () => saveLatest.current(), []);

  const handleQuantityChange = (newQuantity) => {
    pendingQuantity.current = newQuantity;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => saveLatest.current(), 500);
  };

  const handleRemove = async () => {
    const confirmed = await confirm({
      title: 'Remove Item',
      message: 'Remove this item from cart?',
      type: 'warning',
    });
    
    if (!confirmed) return;

    setRemoving(true);
    pendingQuantity.current = null;
    // removeFromCart shows its own message
    const removed = await removeFromCart(item.id);
    if (!removed) setRemoving(false);
  };

  const subtotal = getPrice(item) * item.quantity;
  const stockQuantity = item.stock_quantity || item.product?.stock_quantity || 0;
  const isOutOfStock = stockQuantity === 0;

  return (
    <>
      {/* FIX: Render ConfirmModal so removal prompts work */}
      <ConfirmModal {...confirmState} />
      
      <div
        className={`bg-white rounded-2xl shadow-sm p-4 sm:p-6 ${
          removing ? 'opacity-50' : ''
        } transition-opacity`}
      >
      <div className="flex gap-4 sm:gap-6">
        {/* Product Image */}
        <Link
          to={`/products/${item.slug || item.product?.slug}`}
          className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32"
        >
          <img
            src={item.image_url || item.product?.image_url || PLACEHOLDER_IMAGE}
            alt={item.name || item.product?.name}
            className="w-full h-full object-cover rounded-xl bg-cream-200"
            onError={showPlaceholder}
          />
        </Link>

        {/* Product Details */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1">
              <Link
                to={`/products/${item.slug || item.product?.slug}`}
                className="text-lg font-semibold text-text hover:text-primary-500 line-clamp-2"
              >
                {item.name || item.product?.name}
              </Link>

              {(item.category_name || item.product?.category_name) && (
                <p className="text-sm text-text-muted mt-1">
                  {item.category_name || item.product.category_name}
                </p>
              )}

              {item.variant && (
                <p className="text-sm text-text-muted mt-1">
                  Variant: {item.variant.name}
                </p>
              )}
            </div>

            {/* Remove Button */}
            <button
              onClick={handleRemove}
              disabled={removing}
              className="ml-4 p-2 text-text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Remove from cart"
              aria-label="Remove from cart"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>

          {/* Stock Warning */}
          {isOutOfStock ? (
            <p className="text-red-600 text-sm font-semibold mb-3">
              Out of Stock
            </p>
          ) : item.quantity > stockQuantity ? (
            <p className="text-yellow-600 text-sm font-semibold mb-3">
              Only {stockQuantity} in stock
            </p>
          ) : null}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline text-sm text-text-muted">Quantity:</span>
              <QuantitySelector
                key={selectorKey}
                value={item.quantity}
                onChange={handleQuantityChange}
                stock={stockQuantity}
                size="md"
              />
            </div>

            {/* Price */}
            <div className="text-left sm:text-right">
              <PriceDisplay 
                price={getPrice(item)}
                originalPrice={getOriginalPrice(item)}
                size="md" 
                showDiscount={false}
              />
              {item.quantity > 1 && (
                <p className="text-sm text-gray-600 mt-1">
                  Subtotal: {formatCurrency(subtotal)}
                </p>
              )}
            </div>
          </div>

          {/* Updating Indicator */}
          {updating && (
            <p className="text-sm text-green-600 mt-2 flex items-center gap-2">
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
              Updating...
            </p>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

CartItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string.isRequired,
    quantity: PropTypes.number.isRequired,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    product: PropTypes.shape({
      slug: PropTypes.string,
      name: PropTypes.string,
      image_url: PropTypes.string,
      category_name: PropTypes.string,
      stock_quantity: PropTypes.number,
    }),
    variant: PropTypes.shape({
      name: PropTypes.string,
    }),
  }).isRequired,
};

export default CartItem;

