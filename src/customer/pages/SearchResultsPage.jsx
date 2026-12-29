import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import ProductGrid from '../components/ProductGrid';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Pagination from '../../shared/components/Pagination';
import { searchProducts } from '../../shared/services/productService';
import { useToast } from '../../shared/hooks/useToast';

const PAGE_SIZE = 12;

const SearchResultsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const query = searchParams.get('q') || '';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  useEffect(() => {
    let cancelled = false;

    const fetchResults = async () => {
      if (!query.trim()) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await searchProducts(query, {
          page,
          limit: PAGE_SIZE,
          sortBy,
          sortOrder,
        });

        if (cancelled) return;
        setProducts(response.products || []);
        setPagination({
          currentPage: response.pagination?.currentPage || 1,
          totalPages: response.pagination?.totalPages || 1,
          totalItems: response.pagination?.totalItems || 0,
        });
      } catch (error) {
        if (!cancelled) showToast(error.message || 'Failed to load search results', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchResults();
    return () => {
      cancelled = true;
    };
  }, [query, page, sortBy, sortOrder, showToast]);

  const handleSortChange = (e) => {
    const [newSortBy, newSortOrder] = e.target.value.split('-');
    const params = new URLSearchParams(searchParams);
    params.set('sortBy', newSortBy);
    params.set('sortOrder', newSortOrder);
    params.delete('page');
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const breadcrumbs = [
    { label: 'Search Results' },
  ];

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbs} />

          {/* Search Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Search Results
            </h1>
            {query && (
              <p className="text-gray-600">
                Showing results for <span className="font-semibold">&quot;{query}&quot;</span>
              </p>
            )}
          </div>

          {!query.trim() ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <svg
                className="w-24 h-24 mx-auto text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Enter a search term
              </h2>
              <p className="text-gray-600 mb-8">
                Use the search bar above to find products
              </p>
              <Link
                to="/products"
                className="text-green-600 hover:text-green-700 font-semibold"
              >
                Browse All Products →
              </Link>
            </div>
          ) : (
            <>
              {/* Controls */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="text-gray-600">
                    {pagination.totalItems}{' '}
                    {pagination.totalItems === 1 ? 'result' : 'results'} found
                  </p>
                </div>

                {/* Sort Dropdown */}
                {products.length > 0 && (
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-gray-600">Sort by:</label>
                    <select
                      value={`${sortBy}-${sortOrder}`}
                      onChange={handleSortChange}
                      className="px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="createdAt-desc">Newest First</option>
                      <option value="createdAt-asc">Oldest First</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="name-asc">Name: A to Z</option>
                      <option value="name-desc">Name: Z to A</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Products Grid */}
              <ProductGrid
                products={products}
                loading={loading}
                emptyMessage={`No results found for "${query}"`}
              />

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

              {/* Suggestions for no results */}
              {!loading && products.length === 0 && query.trim() && (
                <div className="bg-white rounded-lg shadow-sm p-8 mt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Search Suggestions:
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>Check your spelling</li>
                    <li>Try more general keywords</li>
                    <li>Try different keywords</li>
                    <li>Use fewer keywords</li>
                  </ul>
                  <div className="mt-6">
                    <Link
                      to="/products"
                      className="text-green-600 hover:text-green-700 font-semibold"
                    >
                      Browse All Products →
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};

export default SearchResultsPage;
