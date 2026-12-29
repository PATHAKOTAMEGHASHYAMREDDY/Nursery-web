import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { getCategories } from '../../shared/services/categoryService';
import { pluralize } from '../../shared/utils/product';

export default function ShopPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesRes = await getCategories({ includeCount: true });
        setCategories(categoriesRes.categories || []);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Icon mapping for categories
  const getCategoryIcon = (name) => {
    const iconMap = {
      'indoor plants': '🏠',
      'outdoor plants': '🌳',
      'succulents & cacti': '🌵',
      'succulents': '🌵',
      'flowering plants': '🌸',
      'herbs & vegetables': '🌿',
      'herbs': '🌿',
      'vegetables': '🌿',
      'air purifying': '💨',
      'lucky plants': '🍀',
      'bonsai trees': '🎋',
      'bonsai': '🎋',
    };
    
    const lowerName = name.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowerName.includes(key)) {
        return icon;
      }
    }
    return '🌱'; // Default icon
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-cream-100">
        {/* Hero Section */}
        <section className="leaf-band text-white pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 text-white">Shop All Plants</h1>
            <p className="text-lg sm:text-xl text-cream-100 max-w-2xl">
              Discover our wide selection of plants for every space and style
            </p>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="container mx-auto px-4 relative -mt-8 sm:-mt-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <Link
              to="/products"
              className="bg-white rounded-2xl shadow-md p-5 sm:p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">🌱</div>
              <h3 className="text-lg sm:text-xl font-semibold text-text mb-1 sm:mb-2">All Products</h3>
              <p className="text-sm sm:text-base text-text-muted mb-2 sm:mb-0">Browse our complete collection</p>
              <span className="inline-block mt-3 sm:mt-4 text-primary-500 font-medium text-sm sm:text-base">
                View All →
              </span>
            </Link>

            <Link
              to="/products?featured=true"
              className="bg-white rounded-2xl shadow-md p-5 sm:p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">⭐</div>
              <h3 className="text-lg sm:text-xl font-semibold text-text mb-1 sm:mb-2">Featured Plants</h3>
              <p className="text-sm sm:text-base text-text-muted mb-2 sm:mb-0">Handpicked favorites</p>
              <span className="inline-block mt-3 sm:mt-4 text-primary-500 font-medium text-sm sm:text-base">
                Shop Featured →
              </span>
            </Link>

            <Link
              to="/products?sort=new"
              className="bg-white rounded-2xl shadow-md p-5 sm:p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 sm:col-span-2 md:col-span-1"
            >
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">🆕</div>
              <h3 className="text-lg sm:text-xl font-semibold text-text mb-1 sm:mb-2">New Arrivals</h3>
              <p className="text-sm sm:text-base text-text-muted mb-2 sm:mb-0">Latest additions to our shop</p>
              <span className="inline-block mt-3 sm:mt-4 text-primary-500 font-medium text-sm sm:text-base">
                See What's New →
              </span>
            </Link>
          </div>
        </section>

        {/* Categories Section */}
        <section className="container mx-auto px-4 py-12 sm:py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-primary-700 mb-6 sm:mb-8">Shop by Category</h2>
          
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="bg-white rounded-lg border-2 border-border p-4 sm:p-6 animate-pulse">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-cream-200 rounded-full mx-auto mb-2 sm:mb-3"></div>
                  <div className="h-3 sm:h-4 bg-cream-200 rounded mx-auto w-3/4 mb-2"></div>
                  <div className="h-2 sm:h-3 bg-cream-200 rounded mx-auto w-1/2"></div>
                </div>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/category/${category.slug}`}
                  className="bg-white rounded-2xl border border-border-light shadow-sm p-4 sm:p-6 hover:border-primary-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center"
                >
                  <div className="text-4xl sm:text-5xl mb-2 sm:mb-3">{getCategoryIcon(category.name)}</div>
                  <h3 className="font-semibold text-text text-sm sm:text-base mb-1">{category.name}</h3>
                  <p className="text-xs sm:text-sm text-text-muted">
                    {pluralize(category.product_count, 'product')}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-text-muted">
              <p>No categories available yet.</p>
            </div>
          )}
        </section>

        {/* Filter Section */}
        <section className="bg-white py-10 sm:py-12 border-y border-border">
          <div className="container mx-auto px-4">
            <h2 className="text-xl sm:text-2xl font-bold text-primary-700 mb-5 sm:mb-6">Shop by Price</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <Link
                to="/products?maxPrice=500"
                className="bg-primary-50 border border-primary-100 rounded-xl p-4 sm:p-5 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <p className="font-semibold text-text text-sm sm:text-base">Under ₹500</p>
                <p className="text-xs sm:text-sm text-text-muted">Budget friendly</p>
              </Link>
              <Link
                to="/products?minPrice=500&maxPrice=1000"
                className="bg-primary-50 border border-primary-100 rounded-xl p-4 sm:p-5 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <p className="font-semibold text-text text-sm sm:text-base">₹500 - ₹1000</p>
                <p className="text-xs sm:text-sm text-text-muted">Popular range</p>
              </Link>
              <Link
                to="/products?minPrice=1000&maxPrice=2000"
                className="bg-primary-50 border border-primary-100 rounded-xl p-4 sm:p-5 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <p className="font-semibold text-text text-sm sm:text-base">₹1000 - ₹2000</p>
                <p className="text-xs sm:text-sm text-text-muted">Premium selection</p>
              </Link>
              <Link
                to="/products?minPrice=2000"
                className="bg-primary-50 border border-primary-100 rounded-xl p-4 sm:p-5 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <p className="font-semibold text-text text-sm sm:text-base">Above ₹2000</p>
                <p className="text-xs sm:text-sm text-text-muted">Luxury plants</p>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-12 sm:py-16">
          <div className="leaf-band shadow-lg rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 text-white text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 text-white">Can't Find What You're Looking For?</h2>
            <p className="text-base sm:text-lg md:text-xl text-cream-100 mb-5 sm:mb-6 max-w-2xl mx-auto">
              Contact us and we'll help you find the perfect plant for your space
            </p>
            <Link
              to="/contact"
              className="inline-block bg-white text-primary-500 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold text-sm sm:text-base hover:bg-cream-50 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
