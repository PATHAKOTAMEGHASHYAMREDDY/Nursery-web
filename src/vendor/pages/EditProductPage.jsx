import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../shared/context/ToastContext';
import { vendorService } from '../../shared/services/vendorService';
import Button from '../../shared/components/Button';
import Input from '../../shared/components/Input';
import ImageUpload from '../../shared/components/ImageUpload';

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    short_description: '',
    slug: '',
    category_id: '',
    mrp: '',
    sale_price: '',
    stock_quantity: '',
    weight_kg: '',
    height_cm: '',
    bag_size: '',
    plant_care: '',
    is_featured: false,
    is_active: true
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCategories();
    fetchProduct();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await vendorService.getVendorCategories();
      setCategories(response.categories || []);
    } catch (error) {
      showToast('Failed to load categories', 'error');
    }
  };

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await vendorService.getVendorProduct(id);
      const product = response.product;

      setFormData({
        name: product.name || '',
        description: product.description || '',
        short_description: product.short_description || '',
        slug: product.slug || '',
        category_id: product.category_id || '',
        mrp: product.mrp || '',
        sale_price: product.sale_price || '',
        stock_quantity: product.stock_quantity || '',
        weight_kg: product.weight_kg || '',
        height_cm: product.height_cm || '',
        bag_size: product.bag_size || '',
        plant_care: product.plant_care || '',
        is_featured: product.is_featured || false,
        is_active: product.is_active !== false
      });

      setImages(product.images || []);
    } catch (error) {
      showToast('Failed to load product', 'error');
      navigate('/vendor/products');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.slug.trim()) newErrors.slug = 'Slug is required';
    if (!formData.category_id) newErrors.category_id = 'Category is required';
    if (!formData.mrp || parseFloat(formData.mrp) <= 0) {
      newErrors.mrp = 'Valid MRP is required';
    }
    if (formData.sale_price && parseFloat(formData.sale_price) > parseFloat(formData.mrp)) {
      newErrors.sale_price = 'Sale price cannot be greater than MRP';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast('Please fix the form errors', 'error');
      return;
    }

    setSaving(true);

    try {
      const data = {
        ...formData,
        mrp: parseFloat(formData.mrp),
        sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
        stock_quantity: formData.stock_quantity ? parseInt(formData.stock_quantity) : 0,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        height_cm: formData.height_cm ? parseInt(formData.height_cm) : null
      };

      await vendorService.updateProduct(id, data);
      showToast('Product updated successfully!', 'success');
      setTimeout(() => navigate('/vendor/products'), 1500);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file) => {
    try {
      const response = await vendorService.uploadProductImage(id, file);
      setImages(prev => [...prev, response.image]);
      showToast('Image uploaded successfully', 'success');
    } catch (error) {
      showToast('Failed to upload image', 'error');
      throw error;
    }
  };

  const handleImageDelete = async (imageId) => {
    try {
      await vendorService.deleteProductImage(id, imageId);
      setImages(prev => prev.filter(img => img.image_id !== imageId));
      showToast('Image deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete image', 'error');
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-4">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <p className="text-gray-600 mt-1">Update product information</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <Input
              label="Product Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              required
            />

            <Input
              label="URL Slug"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              error={errors.slug}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.category_id ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="text-sm text-red-600 mt-1">{errors.category_id}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Short Description
              </label>
              <textarea
                name="short_description"
                value={formData.short_description}
                onChange={handleChange}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="MRP (Maximum Retail Price)"
              name="mrp"
              type="number"
              step="0.01"
              value={formData.mrp}
              onChange={handleChange}
              error={errors.mrp}
              required
            />

            <Input
              label="Sale Price (Optional)"
              name="sale_price"
              type="number"
              step="0.01"
              value={formData.sale_price}
              onChange={handleChange}
              error={errors.sale_price}
              placeholder="Leave empty if same as MRP"
            />
          </div>
        </div>

        {/* Inventory */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Inventory</h2>
          <Input
            label="Stock Quantity"
            name="stock_quantity"
            type="number"
            value={formData.stock_quantity}
            onChange={handleChange}
          />
        </div>

        {/* Shipping & Physical Details */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Physical Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Weight (kg)"
              name="weight_kg"
              type="number"
              step="0.01"
              value={formData.weight_kg}
              onChange={handleChange}
            />
            
            <Input
              label="Height (cm)"
              name="height_cm"
              type="number"
              value={formData.height_cm}
              onChange={handleChange}
            />
            
            <Input
              label="Bag Size"
              name="bag_size"
              value={formData.bag_size}
              onChange={handleChange}
              placeholder="e.g., 10L, 5 gallon"
            />
          </div>
        </div>

        {/* Plant Care */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Plant Care Instructions</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Care Instructions
            </label>
            <textarea
              name="plant_care"
              value={formData.plant_care}
              onChange={handleChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Watering, sunlight, soil requirements, etc."
            />
          </div>
        </div>

        {/* Product Images */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Images</h2>
          <ImageUpload
            images={images}
            onUpload={handleImageUpload}
            onDelete={handleImageDelete}
            maxImages={5}
          />
        </div>

        {/* Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                Active (product will be visible to customers)
              </span>
            </label>
            
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_featured"
                checked={formData.is_featured}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                Featured (show on homepage and featured sections)
              </span>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            type="submit"
            variant="primary"
            isLoading={saving}
            disabled={saving}
          >
            Save Changes
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/vendor/products')}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
