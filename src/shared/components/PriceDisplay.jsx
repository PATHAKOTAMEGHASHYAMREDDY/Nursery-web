import PropTypes from 'prop-types';
import { formatCurrency } from '../utils/formatters';

const PriceDisplay = ({ 
  price, 
  originalPrice = null, 
  size = 'md', 
  showDiscount = true,
  className = '' 
}) => {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPercent = hasDiscount 
    ? Math.round(((originalPrice - price) / originalPrice) * 100) 
    : 0;

  const sizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className={`${sizes[size]} font-bold text-green-600`}>
        {formatCurrency(price)}
      </span>
      
      {hasDiscount && (
        <>
          <span className={`${sizes.sm} text-gray-500 line-through`}>
            {formatCurrency(originalPrice)}
          </span>
          
          {showDiscount && (
            <span className="text-xs font-semibold text-white bg-red-500 px-2 py-1 rounded">
              {discountPercent}% OFF
            </span>
          )}
        </>
      )}
    </div>
  );
};

PriceDisplay.propTypes = {
  price: PropTypes.number.isRequired,
  originalPrice: PropTypes.number,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  showDiscount: PropTypes.bool,
  className: PropTypes.string,
};

export default PriceDisplay;
