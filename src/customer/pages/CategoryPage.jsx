import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import PriceRange from '../components/PriceRange';
import ProductGrid from '../components/ProductGrid';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Pagination from '../../shared/components/Pagination';
import { getCategoryBySlug, getCategoryProducts } from '../../shared/services/categoryService';
import { useToast } from '../../shared/hooks/useToast';

const PAGE_SIZE = 12;

const CategoryPage = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  // Fetch category and products
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch category info
        const categoryResponse = await getCategoryBySlug(slug);
        if (cancelled) return;
        setCategory(categoryResponse.category);

        // Fetch products
        const productsResponse = await getCategoryProducts(slug, {
          page,
          limit: PAGE_SIZE,
          sortBy,
          sortOrder,
          minPrice,
          maxPrice,
        });
        if (cancelled) return;

        setProducts(productsResponse.products || []);
        setPagination({
          currentPage: productsResponse.pagination?.currentPage || 1,
          totalPages: productsResponse.pagination?.totalPages || 1,
          totalItems: productsResponse.pagination?.totalItems || 0,
        });
      } catch (error) {
        if (!cancelled) showToast(error.message || 'Failed to load category', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [slug, page, sortBy, sortOrder, minPrice, maxPrice, showToast]);

  const handleSortChange = (e) => {
    const [newSortBy, newSortOrder] = e.target.value.split('-');
    const params = new URLSearchParams(searchParams);
    params.set('sortBy', newSortBy);
    params.set('sortOrder', newSortOrder);
    params.delete('page');
    setSearchParams(params);
  };

  const handlePriceChange = (prices) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(prices).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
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
    { label: 'Products', path: '/products' },
    { label: category?.name || 'Category' },
  ];

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbs} />

          {/* Category Header */}
          {category && (
            <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
              <div className="flex items-start gap-6">
                {category.image_url && (
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                )}
                <div className="flex-1">
                  <h1 className="text-4xl font-bold text-gray-900 mb-3">
                    {category.name}
                  </h1>
                  {category.description && (
                    <p className="text-gray-600 leading-relaxed">
                      {category.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Products Section */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div>
              <p className="text-gray-600">
                {pagination.totalItems}{' '}
                {pagination.totalItems === 1 ? 'product' : 'products'} found
              </p>
            </div>

            {/* Price filter and sort */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-gray-600">Price:</span>
              <div className="w-48">
                <PriceRange minPrice={minPrice} maxPrice={maxPrice} onChange={handlePriceChange} />
              </div>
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
          </div>

          {/* Products Grid */}
          <ProductGrid
            products={products}
            loading={loading}
            emptyMessage={`No products found in ${category?.name || 'this category'}`}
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
        </div>
      </div>
    </CustomerLayout>
  );
};

export default CategoryPage;
