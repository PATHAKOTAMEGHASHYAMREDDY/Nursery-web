import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import ImageGallery from '../components/ImageGallery';
import QuantitySelector from '../components/QuantitySelector';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import PriceDisplay from '../../shared/components/PriceDisplay';
import RatingStars from '../../shared/components/RatingStars';
import StockBadge from '../../shared/components/StockBadge';
import Loader from '../../shared/components/Loader';
import Button from '../../shared/components/Button';
import { getProductBySlug, getRelatedProducts } from '../../shared/services/productService';
import { useCart } from '../../shared/hooks/useCart';
import { useToast } from '../../shared/hooks/useToast';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState('description');
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await getProductBySlug(slug);
        setProduct(response.product);

        // Fetch related products
        if (response.product?.id) {
          try {
            const relatedResponse = await getRelatedProducts(response.product.id, 4);
            setRelatedProducts(relatedResponse.products || []);
          } catch (error) {
            console.error('Error fetching related products:', error);
          }
        }
      } catch (error) {
        toast.showToast(error.message || 'Failed to load product', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [slug, toast]);

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      // Pass the whole product object with quantity
      // addToCart already shows toast internally
      addToCart(product, quantity);
      setQuantity(1);
    } catch (error) {
      toast.showToast(error.message || 'Failed to add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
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

  const isOutOfStock = product.stock_quantity === 0;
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
                <ImageGallery images={product.images || []} productName={product.name} />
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
                    {product.review_count || 0} {product.review_count === 1 ? 'Review' : 'Reviews'}
                  </span>
                </div>

                {/* SKU */}
                {product.sku && (
                  <p className="text-sm text-gray-500 mb-4">SKU: {product.sku}</p>
                )}

                {/* Price */}
                <div className="mb-6">
                  <PriceDisplay
                    price={parseFloat(product.sale_price) || parseFloat(product.mrp)}
                    originalPrice={product.sale_price && parseFloat(product.sale_price) < parseFloat(product.mrp) ? parseFloat(product.mrp) : null}
                    size="xl"
                  />
                </div>

                {/* Stock Status */}
                <div className="mb-6">
                  <StockBadge stock={product.stock_quantity || 0} size="lg" />
                </div>

                {/* Short Description */}
                {product.short_description && (
                  <p className="text-gray-700 mb-6 leading-relaxed">
                    {product.short_description}
                  </p>
                )}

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

                  <button className="px-6 py-4 border-2 border-green-600 text-green-600 rounded-md hover:bg-green-50 transition-colors font-semibold">
                    <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    <div className="flex gap-2">
                      <button className="text-gray-500 hover:text-green-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                      </button>
                      <button className="text-gray-500 hover:text-green-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                        </svg>
                      </button>
                      <button className="text-gray-500 hover:text-green-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            {/* Tab Headers */}
            <div className="border-b mb-6">
              <div className="flex gap-8">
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
                  {product.specifications ? (
                    <table className="w-full">
                      <tbody className="divide-y">
                        {Object.entries(product.specifications).map(([key, value]) => (
                          <tr key={key}>
                            <td className="py-3 text-gray-600 font-medium capitalize">{key}</td>
                            <td className="py-3 text-gray-900">{value}</td>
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
                <div>
                  <p className="text-gray-600 text-center py-8">
                    Reviews section coming soon!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct.id}
                    to={`/products/${relatedProduct.slug}`}
                    className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-square bg-gray-100">
                      <img
                        src={relatedProduct.image_url || 'https://via.placeholder.com/300'}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {relatedProduct.name}
                      </h3>
                      <PriceDisplay 
                        price={parseFloat(relatedProduct.sale_price) || parseFloat(relatedProduct.mrp)} 
                        originalPrice={relatedProduct.sale_price && parseFloat(relatedProduct.sale_price) < parseFloat(relatedProduct.mrp) ? parseFloat(relatedProduct.mrp) : null}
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
