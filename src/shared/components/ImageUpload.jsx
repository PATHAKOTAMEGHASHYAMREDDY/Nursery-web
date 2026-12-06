import { useState, useRef } from 'react';
import Button from './Button';
import { useToast } from '../context/ToastContext';
import ConfirmModal from './ConfirmModal';
import { useConfirm } from '../hooks/useConfirm';

export default function ImageUpload({ 
  images = [], 
  onUpload, 
  onDelete, 
  maxImages = 5,
  disabled = false 
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const { showToast } = useToast();
  const { confirmState, confirm } = useConfirm();

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + images.length > maxImages) {
      showToast(`You can only upload up to ${maxImages} images`, 'warning');
      return;
    }

    setUploading(true);

    for (const file of files) {
      try {
        await onUpload(file);
      } catch (error) {
        console.error('Upload error:', error);
      }
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (imageId) => {
    const confirmed = await confirm({
      title: 'Delete Image',
      message: 'Are you sure you want to delete this image?',
      type: 'danger',
    });

    if (confirmed) {
      try {
        await onDelete(imageId);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  return (
    <>
      {/* FIX: Render ConfirmModal for delete confirmations */}
      <ConfirmModal {...confirmState} />
      
      <div className="space-y-4">
      {/* Upload Button */}
      {images.length < maxImages && (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            disabled={disabled || uploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || uploading}
            isLoading={uploading}
          >
            {uploading ? 'Uploading...' : '+ Upload Images'}
          </Button>
          <p className="text-sm text-gray-500 mt-2">
            {images.length} / {maxImages} images uploaded
          </p>
        </div>
      )}

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {images.map((image, index) => (
            <div
              key={image.id || image.image_id || index}
              className="relative group aspect-square rounded-lg border-2 border-gray-200 overflow-hidden bg-gray-50"
            >
              <img
                src={image.image_url}
                alt={`Product ${index + 1}`}
                className="w-full h-full object-cover"
              />
              
              {/* Primary Badge */}
              {index === 0 && (
                <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                  Primary
                </div>
              )}

              {/* Delete Button */}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleDelete(image.id || image.image_id)}
                  className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      {images.length === 0 && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <svg className="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-600 mb-2">No images uploaded</p>
          <p className="text-sm text-gray-500">Upload up to {maxImages} product images</p>
        </div>
      )}
    </div>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        type={confirmState.type}
        onConfirm={confirmState.onConfirm}
        onCancel={confirmState.onCancel}
      />
    </>
  );
}
