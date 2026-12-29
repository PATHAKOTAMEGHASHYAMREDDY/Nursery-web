import { useState, useEffect } from 'react';
import { getBanners, createBanner, updateBanner, deleteBanner, toggleBanner } from '../../shared/services/vendorService';
import { useToast } from '../../shared/hooks/useToast';
import { useConfirm } from '../../shared/hooks/useConfirm';
import Button from '../../shared/components/Button';
import Modal from '../../shared/components/Modal';
import ConfirmModal from '../../shared/components/ConfirmModal';

const BannersPage = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const { confirmState, confirm } = useConfirm();

  // Form state with default values
  const [formData, setFormData] = useState({
    title: 'Welcome to GreenLeaf Nursery',
    subtitle: 'Bring nature home with our beautiful collection of plants',
    display_order: 0,
    is_active: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const response = await getBanners();
      setBanners(response?.data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
      toast.showToast(error.message || 'Failed to load banners', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.showToast('Image size should be less than 5MB', 'error');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.showToast('Title is required', 'error');
      return;
    }

    if (!imageFile && !imagePreview) {
      toast.showToast('Image is required', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('subtitle', formData.subtitle);
      data.append('display_order', formData.display_order);
      data.append('is_active', formData.is_active);
      
      if (imageFile) {
        data.append('image', imageFile);
      }

      if (editingBanner) {
        await updateBanner(editingBanner.id, data);
        toast.showToast('Banner updated successfully', 'success');
      } else {
        await createBanner(data);
        toast.showToast('Banner created successfully', 'success');
      }

      await fetchBanners();
      closeModal();
    } catch (error) {
      console.error('Error saving banner:', error);
      toast.showToast(error.message || 'Failed to save banner', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      display_order: banner.display_order,
      is_active: banner.is_active,
    });
    setImagePreview(banner.image_url);
    setImageFile(null);
    setModalOpen(true);
  };

  const handleDelete = async (banner) => {
    const confirmed = await confirm({
      title: 'Delete Banner',
      message: `Are you sure you want to delete "${banner.title}"? This will also delete the uploaded image.`,
      type: 'danger',
    });

    if (!confirmed) return;

    try {
      await deleteBanner(banner.id);
      toast.showToast('Banner deleted successfully', 'success');
      await fetchBanners();
    } catch (error) {
      console.error('Error deleting banner:', error);
      toast.showToast(error.message || 'Failed to delete banner', 'error');
    }
  };

  const handleToggle = async (banner) => {
    try {
      await toggleBanner(banner.id);
      toast.showToast(`Banner ${banner.is_active ? 'deactivated' : 'activated'}`, 'success');
      await fetchBanners();
    } catch (error) {
      console.error('Error toggling banner:', error);
      toast.showToast(error.message || 'Failed to toggle banner status', 'error');
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingBanner(null);
    setFormData({
      title: 'Welcome to GreenLeaf Nursery',
      subtitle: 'Bring nature home with our beautiful collection of plants',
      display_order: 0,
      is_active: true,
    });
    setImageFile(null);
    setImagePreview('');
  };

  const openAddModal = () => {
    setEditingBanner(null);
    setFormData({
      title: 'Welcome to GreenLeaf Nursery',
      subtitle: 'Bring nature home with our beautiful collection of plants',
      display_order: 0,
      is_active: true,
    });
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  return (
    <div className="p-6">
      {/* Confirm Modal */}
      <ConfirmModal {...confirmState} />
      
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
          <p className="text-gray-600 mt-1">Manage homepage hero banners</p>
        </div>
        <Button
          onClick={openAddModal}
          variant="primary"
        >
          + Add New Banner
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="text-gray-600 mt-4">Loading banners...</p>
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No banners yet</h3>
          <p className="text-gray-600 mb-4">Create your first banner to display on the homepage</p>
          <Button onClick={openAddModal} variant="primary">
            Add First Banner
          </Button>
        </div>
      ) : (
        <div className="grid gap-6">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200"
            >
              <div className="flex flex-col md:flex-row">
                {/* Banner Preview */}
                <div className="md:w-1/3 h-48 md:h-auto relative">
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70 flex items-center justify-center">
                    <div className="text-center text-white px-4 drop-shadow-lg">
                      <h3 className="text-xl sm:text-2xl font-bold mb-2 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        {banner.title}
                      </h3>
                      {banner.subtitle && (
                        <p className="text-sm sm:text-base text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                          {banner.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Banner Details */}
                <div className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">
                        {banner.title}
                      </h3>
                      {banner.subtitle && (
                        <p className="text-gray-600">{banner.subtitle}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          banner.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {banner.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span>Display Order: {banner.display_order}</span>
                    <span>•</span>
                    <span>Created: {new Date(banner.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEdit(banner)}
                      variant="outline"
                      size="sm"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleToggle(banner)}
                      variant="outline"
                      size="sm"
                    >
                      {banner.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      onClick={() => handleDelete(banner)}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:border-red-600"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingBanner ? 'Edit Banner' : 'Add New Banner'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Banner Image {!editingBanner && <span className="text-red-500">*</span>}
            </label>
            <div className="mt-1 flex justify-center px-4 sm:px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
              <div className="space-y-2 text-center w-full">
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="mx-auto h-32 w-auto rounded max-w-full"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                      }}
                      className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 min-w-[44px] min-h-[44px] flex items-center justify-center"
                      aria-label="Remove image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-1 text-sm text-gray-600">
                  <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 min-h-[44px] flex items-center px-2">
                    <span>Upload a file</span>
                    <input
                      type="file"
                      className="sr-only"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
              </div>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-base"
              placeholder="Welcome to GreenLeaf Nursery"
            />
          </div>

          {/* Subtitle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subtitle
            </label>
            <textarea
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              rows="3"
              className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-base resize-none"
              placeholder="Bring nature home with our beautiful collection of plants"
            />
          </div>

          {/* Display Order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Order
            </label>
            <input
              type="number"
              value={formData.display_order}
              onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-base"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">Lower number = higher priority</p>
          </div>

          {/* Active Status */}
          <div className="flex items-center min-h-[44px]">
            <input
              type="checkbox"
              id="banner-active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 h-5 w-5"
            />
            <label htmlFor="banner-active" className="ml-3 text-sm text-gray-700 cursor-pointer">
              Active (show on homepage)
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
            <Button
              type="button"
              onClick={closeModal}
              variant="outline"
              className="w-full sm:w-auto min-h-[44px]"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="w-full sm:w-auto min-h-[44px]"
              disabled={submitting}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving...
                </span>
              ) : editingBanner ? (
                'Update Banner'
              ) : (
                'Create Banner'
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BannersPage;
