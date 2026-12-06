import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import ProductGrid from '../components/ProductGrid';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Pagination from '../../shared/components/Pagination';
import { getProducts } from '../../shared/services/productService';
import { getCategories } from '../../shared/services/categoryService';
import { useToast } from '../../shared/hooks/useToast';

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12,
  });

  // Filters
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    sortOrder: searchParams.get('sortOrder') || 'desc',
    inStock: searchParams.get('inStock') === 'true',
  });

  // Temporary filters for mobile (only applied on "Save")
  const [tempFilters, setTempFilters] = useState({ ...filters });

  const [showFilters, setShowFilters] = useState(false);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories({ includeCount: true });
        setCategories(response.categories || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const page = parseInt(searchParams.get('page')) || 1;

        const response = await getProducts({
          page,
          limit: pagination.itemsPerPage,
          ...filters,
        });

        setProducts(response.products || []);
        setPagination({
          currentPage: response.pagination?.currentPage || 1,
          totalPages: response.pagination?.totalPages || 1,
          totalItems: response.pagination?.totalItems || 0,
          itemsPerPage: pagination.itemsPerPage,
        });
      } catch (error) {
        toast.showToast(error.message || 'Failed to load products', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams, filters]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Update URL params
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach((k) => {
      if (newFilters[k]) {
        params.set(k, newFilters[k]);
      }
    });
    setSearchParams(params);
  };

  const handleTempFilterChange = (key, value) => {
    setTempFilters({ ...tempFilters, [key]: value });
  };

  const applyMobileFilters = () => {
    setFilters(tempFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.keys(tempFilters).forEach((k) => {
      if (tempFilters[k]) {
        params.set(k, tempFilters[k]);
      }
    });
    setSearchParams(params);
    setShowFilters(false);
  };

  const clearFilters = () => {
    const clearedFilters = {
      category: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      inStock: false,
    };
    setFilters(clearedFilters);
    setTempFilters(clearedFilters);
    setSearchParams({});
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
              <h1 className="text-3xl font-bold text-gray-900 mb-2">All Products</h1>
              <p className="text-gray-600">
                {pagination.totalItems} {pagination.totalItems === 1 ? 'product' : 'products'} found
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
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
              <div className="bg-white p-6 rounded-lg shadow-sm lg:sticky lg:top-4">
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
                    value={showFilters ? tempFilters.category : filters.category}
                    onChange={(e) => {
                      if (window.innerWidth < 1024) {
                        handleTempFilterChange('category', e.target.value);
                      } else {
                        handleFilterChange('category', e.target.value);
                      }
                    }}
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
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={showFilters ? tempFilters.minPrice : filters.minPrice}
                      onChange={(e) => {
                        if (window.innerWidth < 1024) {
                          handleTempFilterChange('minPrice', e.target.value);
                        } else {
                          handleFilterChange('minPrice', e.target.value);
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={showFilters ? tempFilters.maxPrice : filters.maxPrice}
                      onChange={(e) => {
                        if (window.innerWidth < 1024) {
                          handleTempFilterChange('maxPrice', e.target.value);
                        } else {
                          handleFilterChange('maxPrice', e.target.value);
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>

                {/* Rating Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <select
                    value={showFilters ? tempFilters.minRating : filters.minRating}
                    onChange={(e) => {
                      if (window.innerWidth < 1024) {
                        handleTempFilterChange('minRating', e.target.value);
                      } else {
                        handleFilterChange('minRating', e.target.value);
                      }
                    }}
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
                      checked={showFilters ? tempFilters.inStock : filters.inStock}
                      onChange={(e) => {
                        if (window.innerWidth < 1024) {
                          handleTempFilterChange('inStock', e.target.checked);
                        } else {
                          handleFilterChange('inStock', e.target.checked);
                        }
                      }}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">In Stock Only</span>
                  </label>
                </div>

                {/* Sort By */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={
                      showFilters
                        ? `${tempFilters.sortBy}-${tempFilters.sortOrder}`
                        : `${filters.sortBy}-${filters.sortOrder}`
                    }
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-');
                      if (window.innerWidth < 1024) {
                        handleTempFilterChange('sortBy', sortBy);
                        handleTempFilterChange('sortOrder', sortOrder);
                      } else {
                        handleFilterChange('sortBy', sortBy);
                        handleFilterChange('sortOrder', sortOrder);
                      }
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
