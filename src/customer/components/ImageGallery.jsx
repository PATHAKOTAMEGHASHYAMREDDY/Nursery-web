import { useState } from 'react';
import PropTypes from 'prop-types';
import { PLACEHOLDER_IMAGE } from '../../shared/utils/product';

const ImageGallery = ({ images = [], productName = 'Product' }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageError, setImageError] = useState({});

  // Fallback if no images provided
  const displayImages = images.length > 0 
    ? images 
    : [{ image_url: PLACEHOLDER_IMAGE, id: 'fallback' }];

  const currentImage = displayImages[selectedIndex];

  const handleImageError = (index) => {
    setImageError((prev) => ({ ...prev, [index]: true }));
  };

  const getImageUrl = (image, index) => {
    if (imageError[index]) {
      return PLACEHOLDER_IMAGE;
    }
    return image.image_url || image.url;
  };

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={getImageUrl(currentImage, selectedIndex)}
          alt={`${productName} - Image ${selectedIndex + 1}`}
          onError={() => handleImageError(selectedIndex)}
          className="w-full h-full object-cover"
        />

        {/* Image Counter */}
        {displayImages.length > 1 && (
          <div className="absolute bottom-4 right-4 bg-black bg-opacity-60 text-white px-3 py-1 rounded-full text-sm">
            {selectedIndex + 1} / {displayImages.length}
          </div>
        )}

        {/* Navigation Arrows */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={() =>
                setSelectedIndex((prev) =>
                  prev === 0 ? displayImages.length - 1 : prev - 1
                )
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full shadow-md transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={() =>
                setSelectedIndex((prev) =>
                  prev === displayImages.length - 1 ? 0 : prev + 1
                )
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full shadow-md transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Grid */}
      {displayImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          {displayImages.map((image, index) => (
            <button
              key={image.id || index}
              onClick={() => setSelectedIndex(index)}
              className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                selectedIndex === index
                  ? 'border-green-600 ring-2 ring-green-600 ring-opacity-50'
                  : 'border-gray-200 hover:border-green-400'
              }`}
            >
              <img
                src={getImageUrl(image, index)}
                alt={`${productName} - Thumbnail ${index + 1}`}
                onError={() => handleImageError(index)}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

ImageGallery.propTypes = {
  images: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      image_url: PropTypes.string,
      url: PropTypes.string,
    })
  ),
  productName: PropTypes.string,
};

export default ImageGallery;
