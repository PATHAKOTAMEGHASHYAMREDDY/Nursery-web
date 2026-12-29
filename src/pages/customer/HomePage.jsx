import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../../customer/layouts/CustomerLayout';
import HeroBanner from '../../customer/components/HeroBanner';
import ProductCard from '../../customer/components/ProductCard';
import { getProducts } from '../../shared/services/productService';
import { getCategories } from '../../shared/services/categoryService';
import { getActiveBanners } from '../../shared/services/bannerService';
import { pluralize } from '../../shared/utils/product';

const HIGHLIGHTS = [
  { title: 'Wide Selection', icon: 'M12 21v-9m0 0c0-4 3-7 8-7 0 5-3 8-8 8m0 2c0-3-2.5-5.5-7-5.5C5 13 8 15 12 15' },
  { title: 'Expert Guidance', icon: 'M8 10h8M8 14h5m-9 6l3-3h11a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v14z' },
  { title: 'Safe Delivery', icon: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z' },
  { title: 'Secure Payment', icon: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zm-3 9l2 2 4-4' },
];

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      // Each part loads on its own: one failure must not hide the others
      const [productsRes, categoriesRes, bannersRes] = await Promise.allSettled([
        getProducts({ limit: 8, sortBy: 'createdAt', sortOrder: 'desc' }),
        getCategories({ includeCount: true }),
        getActiveBanners(),
      ]);

      setFeaturedProducts(productsRes.value?.products || []);
      setCategories(categoriesRes.value?.categories || []);
      setBanners(bannersRes.value?.data || []);
      setLoading(false);
    };

    fetchData();
  }, []);
  
  return (
    <CustomerLayout>
      <div className="min-h-screen bg-cream-100">
        <HeroBanner banners={banners} />

        {/* Why shop here */}
        <section className="bg-white border-b border-border-light">
          <ul className="container mx-auto px-4 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {HIGHLIGHTS.map(({ title, icon }) => (
              <li key={title} className="flex items-center gap-3">
                <span className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-50 text-primary-500 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={icon} />
                  </svg>
                </span>
                <span className="text-sm font-semibold text-text">{title}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Categories Preview */}
        <section className="container mx-auto px-4 py-12 sm:py-16">
          <div className="flex justify-between items-center mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary-700">
              Shop by Category
            </h2>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-3 sm:p-4 md:p-6 animate-pulse">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-cream-200 rounded-full mx-auto mb-2 sm:mb-3 md:mb-4"></div>
                  <div className="h-3 sm:h-4 bg-cream-200 rounded mx-auto w-3/4"></div>
                </div>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
              {categories.map((category) => (
                <Link
                  key={category.category_id || category.id}
                  to={`/products?category=${category.slug}`}
                  className="group bg-white rounded-2xl border border-border-light shadow-sm p-4 md:p-6 text-center hover:shadow-lg hover:border-primary-300 hover:-translate-y-1 transition-all duration-300"
                >
                  {category.image_url ? (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 mx-auto mb-2 sm:mb-3 md:mb-4 rounded-full overflow-hidden ring-4 ring-primary-50 transition-transform duration-300 group-hover:scale-110">
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-primary-50 to-primary-200 rounded-full mx-auto mb-2 sm:mb-3 md:mb-4 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                      <svg
                        className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 text-primary-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 21v-9m0 0c0-4 3-7 8-7 0 5-3 8-8 8m0 2c0-3-2.5-5.5-7-5.5C5 13 8 15 12 15"
                        />
                      </svg>
                    </div>
                  )}
                  <h3 className="font-semibold text-text text-xs sm:text-sm md:text-base line-clamp-2 mb-1">
                    {category.name}
                  </h3>
                  {category.product_count !== undefined && (
                    <p className="text-xs md:text-sm text-text-muted">
                      {pluralize(category.product_count, 'product')}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-text-muted">
              <p>No categories available yet.</p>
            </div>
          )}
        </section>

        {/* Featured Products Preview */}
        <section className="bg-white py-12 sm:py-16 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-primary-700">
                Latest Products
              </h2>
              <Link to="/products" className="rounded-full border border-primary-500 px-4 py-2 text-primary-500 hover:bg-primary-500 hover:text-white transition-colors font-medium text-sm">
                View All →
              </Link>
            </div>
            
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                    <div className="h-48 sm:h-56 bg-cream-200"></div>
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-cream-200 rounded w-3/4"></div>
                      <div className="h-3 bg-cream-200 rounded"></div>
                      <div className="h-6 bg-cream-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : featuredProducts.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 sm:py-16 text-text-muted">
                <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-border mb-3 sm:mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <h3 className="text-base sm:text-lg font-medium text-text mb-2">No products yet</h3>
                <p className="text-sm sm:text-base text-text-muted">Please check back soon.</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="leaf-band text-white py-12 sm:py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 text-white">Start Your Green Journey Today</h2>
            <p className="text-lg sm:text-xl text-cream-100 mb-6 sm:mb-8 max-w-2xl mx-auto">
              Transform your space with our carefully curated collection of plants
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
              <Link
                to="/products"
                className="w-full sm:w-auto bg-white text-primary-500 px-6 sm:px-8 py-3 rounded-full font-semibold hover:bg-cream-50 transition-colors"
              >
                Browse Products
              </Link>
              <Link
                to="/about"
                className="w-full sm:w-auto border-2 border-white text-white px-6 sm:px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-primary-500 transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </section>
      </div>
    </CustomerLayout>
  );
}
