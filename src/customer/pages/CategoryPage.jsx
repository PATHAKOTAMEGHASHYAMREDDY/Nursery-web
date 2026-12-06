import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import ProductGrid from '../components/ProductGrid';
import Breadcrumbs from '../../shared/components/Breadcrumbs';
import Pagination from '../../shared/components/Pagination';
import { getCategoryBySlug, getCategoryProducts } from '../../shared/services/categoryService';
import { useToast } from '../../shared/hooks/useToast';

const CategoryPage = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12,
  });

  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');

  // Fetch category and products
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch category info
        const categoryResponse = await getCategoryBySlug(slug);
        setCategory(categoryResponse.category);

        // Fetch products
        const page = parseInt(searchParams.get('page')) || 1;
        const productsResponse = await getCategoryProducts(slug, {
          page,
          limit: pagination.itemsPerPage,
          sortBy,
          sortOrder,
        });

        setProducts(productsResponse.products || []);
        setPagination({
          currentPage: productsResponse.pagination?.currentPage || 1,
          totalPages: productsResponse.pagination?.totalPages || 1,
          totalItems: productsResponse.pagination?.totalItems || 0,
          itemsPerPage: pagination.itemsPerPage,
        });
      } catch (error) {
        toast.showToast(error.message || 'Failed to load category', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, searchParams, sortBy, sortOrder]);

  const handleSortChange = (e) => {
    const [newSortBy, newSortOrder] = e.target.value.split('-');
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);

    const params = new URLSearchParams(searchParams);
    params.set('sortBy', newSortBy);
    params.set('sortOrder', newSortOrder);
    params.delete('page');
    setSearchParams(params);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page);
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
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-gray-600">
                {pagination.totalItems}{' '}
                {pagination.totalItems === 1 ? 'product' : 'products'} found
              </p>
            </div>

            {/* Sort Dropdown */}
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
