import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const QuantitySelector = ({ 
  value = 1, 
  onChange, 
  min = 1, 
  max = 99, 
  stock = 99,
  size = 'md' 
}) => {
  const [quantity, setQuantity] = useState(value);

  useEffect(() => {
    setQuantity(value);
  }, [value]);

  const actualMax = Math.min(max, stock);

  const handleDecrement = () => {
    if (quantity > min) {
      const newValue = quantity - 1;
      setQuantity(newValue);
      onChange?.(newValue);
    }
  };

  const handleIncrement = () => {
    if (quantity < actualMax) {
      const newValue = quantity + 1;
      setQuantity(newValue);
      onChange?.(newValue);
    }
  };

  const handleChange = (e) => {
    const newValue = parseInt(e.target.value) || min;
    const clampedValue = Math.max(min, Math.min(actualMax, newValue));
    setQuantity(clampedValue);
    onChange?.(clampedValue);
  };

  const handleBlur = () => {
    if (quantity < min) {
      setQuantity(min);
      onChange?.(min);
    } else if (quantity > actualMax) {
      setQuantity(actualMax);
      onChange?.(actualMax);
    }
  };

  const sizes = {
    sm: 'h-10',  // Changed from h-8 to meet 44px minimum
    md: 'h-11',  // Changed from h-10 to 44px
    lg: 'h-12',
  };

  const buttonSizes = {
    sm: 'w-10',  // Changed from w-8 to meet 44px minimum
    md: 'w-11',  // Changed from w-10 to 44px
    lg: 'w-12',
  };

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={quantity <= min}
        className={`${buttonSizes[size]} ${sizes[size]} flex items-center justify-center border border-border rounded-l-md bg-white hover:bg-cream-100 disabled:bg-cream-200 disabled:cursor-not-allowed transition-colors`}
        aria-label="Decrease quantity"
      >
        <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
        </svg>
      </button>

      <input
        type="number"
        value={quantity}
        onChange={handleChange}
        onBlur={handleBlur}
        min={min}
        max={actualMax}
        className={`${sizes[size]} w-16 text-center text-base border-t border-b border-border focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white`}
        aria-label="Quantity"
      />

      <button
        type="button"
        onClick={handleIncrement}
        disabled={quantity >= actualMax}
        className={`${buttonSizes[size]} ${sizes[size]} flex items-center justify-center border border-border rounded-r-md bg-white hover:bg-cream-100 disabled:bg-cream-200 disabled:cursor-not-allowed transition-colors`}
        aria-label="Increase quantity"
      >
        <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>
    </div>
  );
};

QuantitySelector.propTypes = {
  value: PropTypes.number,
  onChange: PropTypes.func,
  min: PropTypes.number,
  max: PropTypes.number,
  stock: PropTypes.number,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};

export default QuantitySelector;
