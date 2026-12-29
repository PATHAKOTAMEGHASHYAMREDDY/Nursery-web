import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import QuantitySelector from './QuantitySelector';
import Modal from '../../shared/components/Modal';
import Button from '../../shared/components/Button';
import PriceDisplay from '../../shared/components/PriceDisplay';
import RatingStars from '../../shared/components/RatingStars';
import StockBadge from '../../shared/components/StockBadge';
import { useCart } from '../../shared/hooks/useCart';
import { getProductBySlug } from '../../shared/services/productService';
import { getOriginalPrice, getPrice, showPlaceholder, PLACEHOLDER_IMAGE } from '../../shared/utils/product';

/** Small product window opened from a product card */
const QuickViewModal = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [description, setDescription] = useState(product.description || '');

  // The product list does not carry the description, so get it when needed
  useEffect(() => {
    if (product.description) return undefined;
    let cancelled = false;
    getProductBySlug(product.slug)
      .then((response) => {
        if (!cancelled) setDescription(response.product?.description || '');
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [product.slug, product.description]);

  const isOutOfStock = !product.stock_quantity;

  const handleAddToCart = async () => {
    setAdding(true);
    const added = await addToCart(product, quantity);
    setAdding(false);
    if (added) onClose();
  };

  return (
    <Modal isOpen onClose={onClose} title={product.name} size="lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <img
          src={product.image_url || product.images?.[0]?.image_url || PLACEHOLDER_IMAGE}
          alt={product.name}
          onError={showPlaceholder}
          className="w-full aspect-square object-cover rounded-lg bg-cream-200"
        />
        <div className="space-y-4">
          <RatingStars rating={product.average_rating} size="sm" showCount count={product.review_count || 0} />
          <PriceDisplay price={getPrice(product)} originalPrice={getOriginalPrice(product)} size="lg" />
          <StockBadge stock={product.stock_quantity || 0} size="sm" />
          {description && <p className="text-sm text-gray-700 line-clamp-5">{description}</p>}
          {!isOutOfStock && (
            <QuantitySelector value={quantity} onChange={setQuantity} stock={product.stock_quantity} />
          )}
          <Button onClick={handleAddToCart} fullWidth isLoading={adding} disabled={isOutOfStock}>
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </Button>
          <Link
            to={`/products/${product.slug}`}
            className="block text-center text-sm font-semibold text-green-600 hover:text-green-700"
          >
            View full details →
          </Link>
        </div>
      </div>
    </Modal>
  );
};

QuickViewModal.propTypes = {
  product: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default QuickViewModal;
