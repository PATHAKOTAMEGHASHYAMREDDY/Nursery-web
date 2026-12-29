import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import ImageGallery from '../components/ImageGallery';
import ProductReviews from '../components/ProductReviews';
import QuantitySelector from '../components/QuantitySelector';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import PriceDisplay from '../../shared/components/PriceDisplay';
import RatingStars from '../../shared/components/RatingStars';
import ShareButtons from '../../shared/components/ShareButtons';
import StockBadge from '../../shared/components/StockBadge';
import Loader from '../../shared/components/Loader';
import Button from '../../shared/components/Button';
import { getProductBySlug, getRelatedProducts } from '../../shared/services/productService';
import { useCart } from '../../shared/hooks/useCart';
import { useToast } from '../../shared/hooks/useToast';
import { useWishlist } from '../../shared/hooks/useWishlist';
import { formatWeight } from '../../shared/utils/formatters';
import {
  getOriginalPrice,
  getPrice,
  pluralize,
  showPlaceholder,
  PLACEHOLDER_IMAGE,
} from '../../shared/utils/product';

/** Rows for the Specifications tab, built from the product's own details */
const getSpecifications = (product) =>
  [
    ['Height', Number(product.height_cm) > 0 && `${Number(product.height_cm)} cm`],
    ['Bag size', product.bag_size],
    ['Weight', formatWeight(product.weight_kg)],
    ['Plant care', product.plant_care],
  ].filter(([, value]) => value);

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState('description');
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setProduct(null);
      setRelatedProducts([]);
      setQuantity(1);
      setSelectedTab('description');
      try {
        const response = await getProductBySlug(slug);
        if (cancelled) return;
        setProduct(response.product);

        // Fetch related products
        if (response.product?.id) {
          try {
            const relatedResponse = await getRelatedProducts(response.product.id, 4);
            if (!cancelled) setRelatedProducts(relatedResponse.products || []);
          } catch (error) {
            console.error('Error fetching related products:', error);
          }
        }
      } catch (error) {
        if (!cancelled) showToast(error.message || 'Failed to load product', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
    return () => {
      cancelled = true;
    };
  }, [slug, showToast]);

  const handleAddToCart = async () => {
    setAddingToCart(true);
    // addToCart shows its own message
    const added = await addToCart(product, quantity);
    if (added) setQuantity(1);
    setAddingToCart(false);
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex justify-center items-center min-h-screen">
          <Loader text="Loading product..." />
        </div>
      </CustomerLayout>
    );
  }

  if (!product) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
          <p className="text-gray-600 mb-8">The product you're looking for doesn't exist.</p>
          <Link to="/products" className="text-green-600 hover:text-green-700 font-semibold">
            ← Back to Products
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  const isOutOfStock = !product.stock_quantity;
  const inWishlist = isInWishlist(product.id);
  const specifications = getSpecifications(product);
  const breadcrumbs = [
    { label: 'Products', path: '/products' },
    { label: product.category_name || 'Category', path: `/category/${product.category_slug}` },
    { label: product.name },
  ];

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbs} />

          {/* Product Main Section */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Image Gallery */}
              <div>
                <ImageGallery key={product.id} images={product.images || []} productName={product.name} />
              </div>

              {/* Product Info */}
              <div>
                {/* Category */}
                <Link
                  to={`/category/${product.category_slug}`}
                  className="text-sm text-green-600 hover:text-green-700 font-medium mb-2 inline-block"
                >
                  {product.category_name}
                </Link>

                {/* Product Name */}
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-4 mb-4">
                  <RatingStars
                    rating={product.average_rating || 0}
                    size="md"
                    showCount
                    count={product.review_count || 0}
                  />
                  <span className="text-sm text-gray-600">
                    {pluralize(product.review_count, 'Review')}
                  </span>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <PriceDisplay
                    price={getPrice(product)}
                    originalPrice={getOriginalPrice(product)}
                    size="xl"
                  />
                </div>

                {/* Stock Status */}
                <div className="mb-6">
                  <StockBadge stock={product.stock_quantity || 0} size="lg" />
                </div>

                {/* Quantity Selector */}
                {!isOutOfStock && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity
                    </label>
                    <QuantitySelector
                      value={quantity}
                      onChange={setQuantity}
                      stock={product.stock_quantity}
                      size="lg"
                    />
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <Button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || addingToCart}
                    variant="primary"
                    className="flex-1 py-4 text-lg"
                  >
                    {addingToCart ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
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
                        Adding to Cart...
                      </span>
                    ) : isOutOfStock ? (
                      'Out of Stock'
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                  </Button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-pressed={inWishlist}
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`px-6 py-4 border-2 rounded-md transition-colors font-semibold ${
                      inWishlist
                        ? 'border-red-500 text-red-500 hover:bg-red-50'
                        : 'border-green-600 text-green-600 hover:bg-green-50'
                    }`}
                  >
                    <svg className="w-6 h-6 mx-auto" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                </div>

                {/* Product Meta */}
                <div className="border-t pt-6 space-y-2 text-sm">
                  {product.category_name && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600 font-medium">Category:</span>
                      <Link
                        to={`/category/${product.category_slug}`}
                        className="text-green-600 hover:text-green-700"
                      >
                        {product.category_name}
                      </Link>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600 font-medium">Share:</span>
                    <ShareButtons text={product.name} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-8">
            {/* Tab Headers */}
            <div className="border-b mb-6 overflow-x-auto scrollbar-hide">
              <div className="flex gap-5 sm:gap-8 text-sm sm:text-base whitespace-nowrap">
                <button
                  onClick={() => setSelectedTab('description')}
                  className={`pb-4 font-semibold transition-colors ${
                    selectedTab === 'description'
                      ? 'text-green-600 border-b-2 border-green-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setSelectedTab('specifications')}
                  className={`pb-4 font-semibold transition-colors ${
                    selectedTab === 'specifications'
                      ? 'text-green-600 border-b-2 border-green-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Specifications
                </button>
                <button
                  onClick={() => setSelectedTab('reviews')}
                  className={`pb-4 font-semibold transition-colors ${
                    selectedTab === 'reviews'
                      ? 'text-green-600 border-b-2 border-green-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Reviews ({product.review_count || 0})
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div>
              {selectedTab === 'description' && (
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {product.description || 'No description available.'}
                  </p>
                </div>
              )}

              {selectedTab === 'specifications' && (
                <div className="space-y-3">
                  {specifications.length > 0 ? (
                    <table className="w-full">
                      <tbody className="divide-y">
                        {specifications.map(([label, value]) => (
                          <tr key={label}>
                            <td className="py-3 pr-4 text-gray-600 font-medium align-top w-1/3">{label}</td>
                            <td className="py-3 text-gray-900 whitespace-pre-line">{value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-gray-600">No specifications available.</p>
                  )}
                </div>
              )}

              {selectedTab === 'reviews' && (
                <ProductReviews key={product.id} productId={product.id} />
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct.id}
                    to={`/products/${relatedProduct.slug}`}
                    className="bg-white rounded-2xl ring-1 ring-border-light shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="aspect-square bg-gray-100">
                      <img
                        src={relatedProduct.image_url || PLACEHOLDER_IMAGE}
                        alt={relatedProduct.name}
                        onError={showPlaceholder}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {relatedProduct.name}
                      </h3>
                      <PriceDisplay 
                        price={getPrice(relatedProduct)}
                        originalPrice={getOriginalPrice(relatedProduct)}
                        size="md" 
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};

export default ProductDetailPage;
