import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Pagination from '../../shared/components/Pagination';
import RatingStars from '../../shared/components/RatingStars';
import { reviewService } from '../../shared/services/reviewService';
import { formatDate } from '../../shared/utils/formatters';

const PAGE_SIZE = 5;

/** Approved reviews of one product */
const ProductReviews = ({ productId }) => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    reviewService
      .getProductReviews(productId, { page, limit: PAGE_SIZE })
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load reviews');
      });
    return () => {
      cancelled = true;
    };
  }, [productId, page]);

  if (error) return <p className="text-red-600 text-center py-8">{error}</p>;
  if (!data) return <p className="text-gray-600 text-center py-8">Loading reviews...</p>;
  if (!data.reviews?.length) {
    return (
      <p className="text-gray-600 text-center py-8">
        No reviews yet. You can write one from your orders after the product is delivered.
      </p>
    );
  }

  return (
    <div>
      <ul className="divide-y">
        {data.reviews.map((review) => (
          <li key={review.id} className="py-5 first:pt-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
              <RatingStars rating={review.rating} size="sm" />
              <span className="font-semibold text-gray-900">{review.user_name || 'Customer'}</span>
              <span className="text-sm text-gray-500">{formatDate(review.created_at)}</span>
            </div>
            {review.title && <p className="font-medium text-gray-900 mb-1">{review.title}</p>}
            {review.comment && (
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{review.comment}</p>
            )}
          </li>
        ))}
      </ul>
      <Pagination
        currentPage={page}
        totalPages={data.pagination?.pages || 1}
        onPageChange={setPage}
      />
    </div>
  );
};

ProductReviews.propTypes = {
  productId: PropTypes.string.isRequired,
};

export default ProductReviews;
