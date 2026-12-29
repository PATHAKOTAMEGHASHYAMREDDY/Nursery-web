import PropTypes from 'prop-types';
import { formatCurrency } from '../utils/formatters';

const PriceDisplay = ({ 
  price: rawPrice,
  originalPrice: rawOriginalPrice = null,
  size = 'md', 
  showDiscount = true,
  className = '' 
}) => {
  // Prices from the API can be text, and text compares wrongly ("99" > "100")
  const price = Number(rawPrice) || 0;
  const originalPrice = Number(rawOriginalPrice) || 0;
  const hasDiscount = originalPrice > price;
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
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <span className={`${sizes[size]} font-bold text-green-600`}>
        {formatCurrency(price)}
      </span>
      
      {hasDiscount && (
        <>
          <span className={`${sizes.sm} text-gray-500 line-through`}>
            {formatCurrency(originalPrice)}
          </span>
          
          {showDiscount && (
            <span className="text-xs font-semibold text-white bg-red-500 px-2 py-0.5 rounded-full">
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
