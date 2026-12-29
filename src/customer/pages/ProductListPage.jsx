import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import PriceRange from '../components/PriceRange';
import ProductGrid from '../components/ProductGrid';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Pagination from '../../shared/components/Pagination';
import { getProducts } from '../../shared/services/productService';
import { getCategories } from '../../shared/services/categoryService';
import { useToast } from '../../shared/hooks/useToast';

const PAGE_SIZE = 12;
const DESKTOP = '(min-width: 1024px)';

const DEFAULT_FILTERS = {
  category: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  inStock: false,
  featured: false,
};

/** The page address holds the filters, so links, refresh and the back button all work */
const readFilters = (params) => ({
  category: params.get('category') || '',
  minPrice: params.get('minPrice') || '',
  maxPrice: params.get('maxPrice') || '',
  minRating: params.get('minRating') || '',
  sortBy: params.get('sortBy') || DEFAULT_FILTERS.sortBy,
  sortOrder: params.get('sortOrder') || DEFAULT_FILTERS.sortOrder,
  inStock: params.get('inStock') === 'true',
  featured: params.get('featured') === 'true',
});

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });

  // Mobile: changes wait here until "Apply Filters"
  const [tempFilters, setTempFilters] = useState(filters);
  const [showFilters, setShowFilters] = useState(false);
  const shownFilters = showFilters ? tempFilters : filters;

  // Fetch categories
  useEffect(() => {
    getCategories({ includeCount: true })
      .then((response) => setCategories(response.categories || []))
      .catch((error) => console.error('Error fetching categories:', error.message));
  }, []);

  // The mobile filter window closes when the screen becomes wide
  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const closeOnDesktop = () => media.matches && setShowFilters(false);
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, []);

  // Fetch products
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await getProducts({ page, limit: PAGE_SIZE, ...filters });
        if (cancelled) return; // a newer filter was chosen meanwhile
        setProducts(response.products || []);
        setPagination({
          currentPage: response.pagination?.currentPage || 1,
          totalPages: response.pagination?.totalPages || 1,
          totalItems: response.pagination?.totalItems || 0,
        });
      } catch (error) {
        if (!cancelled) showToast(error.message || 'Failed to load products', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [filters, page, showToast]);

  /** Save filters in the page address and go back to page 1 */
  const applyFilters = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== DEFAULT_FILTERS[key]) params.set(key, value);
    });
    setSearchParams(params);
  };

  const handleFilterChange = (changes) => {
    if (showFilters) {
      setTempFilters((prev) => ({ ...prev, ...changes }));
    } else {
      applyFilters({ ...filters, ...changes });
    }
  };

  const openMobileFilters = () => {
    setTempFilters(filters);
    setShowFilters(true);
  };

  const applyMobileFilters = () => {
    applyFilters(tempFilters);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setTempFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const title = filters.featured
    ? 'Featured Plants'
    : searchParams.get('sort') === 'new'
    ? 'New Arrivals'
    : 'All Products';

  const breadcrumbs = [
    { label: 'Products' },
  ];

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbs} />

          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
              <p className="text-gray-600">
                {pagination.totalItems} {pagination.totalItems === 1 ? 'product' : 'products'} found
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={openMobileFilters}
              className="lg:hidden bg-white px-4 py-2 rounded-md shadow-sm border border-gray-300 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              Filters
            </button>
          </div>

          <div className="flex gap-6">
            {/* Sidebar Filters */}
            <aside
              className={`${
                showFilters ? 'fixed inset-0 z-50 bg-white overflow-y-auto' : 'hidden'
              } lg:block lg:static lg:w-64 flex-shrink-0`}
            >
              <div className="bg-white p-6 pb-28 lg:pb-6 rounded-lg shadow-sm lg:sticky lg:top-4">
                {/* Mobile Header */}
                <div className="lg:hidden flex justify-between items-center mb-6 pb-4 border-b">
                  <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                {/* Desktop Header */}
                <div className="hidden lg:flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-900">Filters</h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-green-600 hover:text-green-700"
                  >
                    Clear All
                  </button>
                </div>

                {/* Category Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={shownFilters.category}
                    onChange={(e) => handleFilterChange({ category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name} {cat.product_count ? `(${cat.product_count})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <PriceRange
                    minPrice={shownFilters.minPrice}
                    maxPrice={shownFilters.maxPrice}
                    onChange={handleFilterChange}
                    delay={showFilters ? 0 : 600}
                  />
                </div>

                {/* Rating Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <select
                    value={shownFilters.minRating}
                    onChange={(e) => handleFilterChange({ minRating: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Any Rating</option>
                    <option value="4">4★ & above</option>
                    <option value="3">3★ & above</option>
                    <option value="2">2★ & above</option>
                    <option value="1">1★ & above</option>
                  </select>
                </div>

                {/* In Stock Only */}
                <div className="mb-6">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shownFilters.inStock}
                      onChange={(e) => handleFilterChange({ inStock: e.target.checked })}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">In Stock Only</span>
                  </label>
                </div>

                {/* Featured Only */}
                <div className="mb-6">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shownFilters.featured}
                      onChange={(e) => handleFilterChange({ featured: e.target.checked })}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Featured Only</span>
                  </label>
                </div>

                {/* Sort By */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={`${shownFilters.sortBy}-${shownFilters.sortOrder}`}
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-');
                      handleFilterChange({ sortBy, sortOrder });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="createdAt-desc">Newest First</option>
                    <option value="createdAt-asc">Oldest First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Name: A to Z</option>
                    <option value="name-desc">Name: Z to A</option>
                  </select>
                </div>

                {/* Mobile Action Buttons */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3">
                  <button
                    onClick={clearFilters}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-50"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={applyMobileFilters}
                    className="flex-1 px-4 py-3 bg-green-600 text-white rounded-md font-medium hover:bg-green-700"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              <ProductGrid products={products} loading={loading} />

              {/* Pagination */}
              {!loading && products.length > 0 && (
                <div className="mt-8">
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default ProductListPage;
