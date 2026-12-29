import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

const INPUT_CLASS =
  'w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500';

/**
 * Min / max price boxes. The filter is applied shortly after typing stops,
 * not on every key, and never while min is higher than max.
 */
const PriceRange = ({ minPrice, maxPrice, onChange, delay = 600 }) => {
  const [values, setValues] = useState({ minPrice, maxPrice });
  const [applied, setApplied] = useState({ minPrice, maxPrice });

  // The filter changed somewhere else (Clear All, browser back): show the new values
  if (applied.minPrice !== minPrice || applied.maxPrice !== maxPrice) {
    setApplied({ minPrice, maxPrice });
    setValues({ minPrice, maxPrice });
  }

  const isInvalid =
    values.minPrice !== '' && values.maxPrice !== '' && Number(values.minPrice) > Number(values.maxPrice);
  const hasChanged = values.minPrice !== minPrice || values.maxPrice !== maxPrice;

  const latestOnChange = useRef(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  });

  useEffect(() => {
    if (!hasChanged || isInvalid) return undefined;
    const timer = setTimeout(() => latestOnChange.current(values), delay);
    return () => clearTimeout(timer);
  }, [values, hasChanged, isInvalid, delay]);

  const handleChange = (e) => {
    const value = e.target.value.replace('-', '');
    setValues((prev) => ({ ...prev, [e.target.name]: value }));
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="number"
          min="0"
          name="minPrice"
          placeholder="Min"
          aria-label="Minimum price"
          value={values.minPrice}
          onChange={handleChange}
          className={INPUT_CLASS}
        />
        <input
          type="number"
          min="0"
          name="maxPrice"
          placeholder="Max"
          aria-label="Maximum price"
          value={values.maxPrice}
          onChange={handleChange}
          className={INPUT_CLASS}
        />
      </div>
      {isInvalid && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          Min price is higher than max price
        </p>
      )}
    </div>
  );
};

PriceRange.propTypes = {
  minPrice: PropTypes.string.isRequired,
  maxPrice: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  delay: PropTypes.number,
};

export default PriceRange;
