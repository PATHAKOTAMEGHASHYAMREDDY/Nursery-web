import { useId } from 'react';
import PropTypes from 'prop-types';

const RatingStars = ({ rating: rawRating = 0, maxRating = 5, size = 'md', showCount = false, count = 0, interactive = false, onRate }) => {
  const rating = Number(rawRating) || 0;
  const gradientId = useId(); // unique per rating, so half stars do not copy another product
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const handleClick = (value) => {
    if (interactive && onRate) {
      onRate(value);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[...Array(maxRating)].map((_, index) => {
          const starValue = index + 1;
          const isFilled = starValue <= Math.round(rating);
          const isPartial = starValue > rating && starValue - rating < 1;

          return (
            <button
              key={index}
              type="button"
              disabled={!interactive}
              onClick={() => handleClick(starValue)}
              className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
            >
              {isPartial ? (
                <svg
                  className={`${sizes[size]} text-yellow-400`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <defs>
                    <linearGradient id={`${gradientId}-${index}`}>
                      <stop offset={`${(rating % 1) * 100}%`} stopColor="currentColor" />
                      <stop offset={`${(rating % 1) * 100}%`} stopColor="rgb(229 231 235)" />
                    </linearGradient>
                  </defs>
                  <path
                    fill={`url(#${gradientId}-${index})`}
                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                  />
                </svg>
              ) : (
                <svg
                  className={`${sizes[size]} ${isFilled ? 'text-yellow-400' : 'text-gray-300'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
      {showCount && (
        <span className="text-sm text-gray-600">
          ({count})
        </span>
      )}
    </div>
  );
};

RatingStars.propTypes = {
  rating: PropTypes.number,
  maxRating: PropTypes.number,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  showCount: PropTypes.bool,
  count: PropTypes.number,
  interactive: PropTypes.bool,
  onRate: PropTypes.func,
};

export default RatingStars;
