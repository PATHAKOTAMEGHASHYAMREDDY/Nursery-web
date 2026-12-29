import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../shared/context/ToastContext';
import { vendorService } from '../../shared/services/vendorService';
import Button from '../../shared/components/Button';
import Input from '../../shared/components/Input';

export default function AddProductPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    slug: '',
    category_id: '',
    mrp: '',
    sale_price: '',
    stock_quantity: '0',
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
  }, []);

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const response = await vendorService.getVendorCategories();
      setCategories(response.categories || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
      setCategories([]);
      showToast('Failed to load categories: ' + error.message, 'error');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Auto-generate slug from name
    if (name === 'name') {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData(prev => ({ ...prev, slug }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = ''; // so the same file can be picked again
    
    if (files.length + imageFiles.length > 5) {
      showToast('You can upload maximum 5 images', 'error');
      return;
    }

    // Validate each file
    const validFiles = [];

    files.forEach(file => {
      if (!file.type.startsWith('image/')) {
        showToast(`${file.name} is not a valid image file`, 'error');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name} is too large (max 5MB)`, 'error');
        return;
      }

      validFiles.push(file);
    });

    // Previews stay in the same order as the files, the first one is the main image
    setImagePreviews(prev => [...prev, ...validFiles.map(file => URL.createObjectURL(file))]);
    setImageFiles(prev => [...prev, ...validFiles]);
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.slug.trim()) newErrors.slug = 'Slug is required';
    if (!formData.category_id) newErrors.category_id = 'Category is required';
    
    const mrp = parseFloat(formData.mrp);
    const salePrice = parseFloat(formData.sale_price);
    
    if (!formData.mrp || mrp <= 0) {
      newErrors.mrp = 'Valid MRP is required';
    }
    if (!formData.sale_price || salePrice <= 0) {
      newErrors.sale_price = 'Valid sale price is required';
    }
    if (salePrice > mrp) {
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

    setLoading(true);

    try {
      // Create FormData
      const submitData = new FormData();
      
      // Append form fields
      submitData.append('name', formData.name);
      submitData.append('description', formData.description || '');
      submitData.append('slug', formData.slug);
      submitData.append('category_id', formData.category_id);
      submitData.append('mrp', formData.mrp);
      submitData.append('sale_price', formData.sale_price);
      submitData.append('stock_quantity', formData.stock_quantity || 0);
      submitData.append('weight_kg', formData.weight_kg || '');
      submitData.append('height_cm', formData.height_cm || '');
      submitData.append('bag_size', formData.bag_size || '');
      submitData.append('plant_care', formData.plant_care || '');
      submitData.append('is_featured', formData.is_featured);
      submitData.append('is_active', formData.is_active);
      
      // Append image files
      imageFiles.forEach((file) => {
        submitData.append('images', file);
      });

      const response = await vendorService.createProduct(submitData);
      
      showToast(
        response.failed_images ? response.message : 'Product created successfully!',
        response.failed_images ? 'warning' : 'success'
      );
      setTimeout(() => navigate('/vendor/products'), 1500);
    } catch (error) {
      showToast(error.message || 'Failed to create product', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        <p className="text-gray-600 mt-1">Create a new product listing</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
        {/* Basic Information */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="e.g., Monstera Deliciosa"
              required
            />

            <Input
              label="Slug"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              error={errors.slug}
              placeholder="monstera-deliciosa"
              helperText="Auto-generated from name"
              required
            />

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                disabled={categoriesLoading}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.category_id ? 'border-red-500' : 'border-gray-300'
                } ${categoriesLoading ? 'bg-gray-100' : ''}`}
                required
              >
                <option value="">
                  {categoriesLoading ? 'Loading categories...' : 'Select a category'}
                </option>
                {categories.map(cat => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="text-sm text-red-600 mt-1">{errors.category_id}</p>
              )}
              {!categoriesLoading && categories.length === 0 && (
                <p className="text-sm text-yellow-600 mt-1">
                  No categories available. Please create categories first.
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Detailed product description"
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="MRP (Maximum Retail Price)"
              name="mrp"
              type="number"
              step="0.01"
              min="0"
              value={formData.mrp}
              onChange={handleChange}
              error={errors.mrp}
              placeholder="999.00"
              required
            />

            <Input
              label="Sale Price"
              name="sale_price"
              type="number"
              step="0.01"
              min="0"
              value={formData.sale_price}
              onChange={handleChange}
              error={errors.sale_price}
              placeholder="799.00"
              helperText="Must be less than or equal to MRP"
              required
            />
          </div>
        </div>

        {/* Inventory */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Inventory & Specifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Stock Quantity"
              name="stock_quantity"
              type="number"
              min="0"
              value={formData.stock_quantity}
              onChange={handleChange}
              placeholder="0"
            />

            <Input
              label="Weight (kg)"
              name="weight_kg"
              type="number"
              step="0.01"
              min="0"
              value={formData.weight_kg}
              onChange={handleChange}
              placeholder="2.5"
            />

            <Input
              label="Height (cm)"
              name="height_cm"
              type="number"
              min="0"
              value={formData.height_cm}
              onChange={handleChange}
              placeholder="30"
            />

            <Input
              label="Bag/Pot Size"
              name="bag_size"
              value={formData.bag_size}
              onChange={handleChange}
              placeholder="e.g., 10 inch, Large"
            />

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Plant Care Instructions
              </label>
              <textarea
                name="plant_care"
                value={formData.plant_care}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Water once a week, indirect sunlight..."
              />
            </div>
          </div>
        </div>

        {/* Images */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Images</h2>
          
          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                  {index === 0 && (
                    <span className="absolute top-1 left-1 bg-green-600 text-white text-xs px-2 py-1 rounded">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded hover:bg-red-700"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {imageFiles.length < 5 && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
                id="product-images"
              />
              <label htmlFor="product-images" className="cursor-pointer">
                <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-600 mb-1">Click to upload product images</p>
                <p className="text-xs text-gray-500">PNG, JPG up to 5MB each (max 5 images)</p>
              </label>
            </div>
          )}
          
          {imagePreviews.length > 0 && (
            <p className="text-sm text-gray-600 mt-2">
              {imagePreviews.length} / 5 images selected
            </p>
          )}
        </div>

        {/* Options */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Options</h2>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_featured"
                checked={formData.is_featured}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                Featured Product
              </span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                Active (Visible to customers)
              </span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            type="submit"
            variant="primary"
            isLoading={loading}
            disabled={loading}
          >
            Create Product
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
