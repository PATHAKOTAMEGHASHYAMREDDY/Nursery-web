import { useState, useEffect } from 'react';
import { useToast } from '../../../shared/context/ToastContext';
import { addressService } from '../../../shared/services/addressService';
import Button from '../../../shared/components/Button';
import Modal from '../../../shared/components/Modal';
import ConfirmModal from '../../../shared/components/ConfirmModal';
import { useConfirm } from '../../../shared/hooks/useConfirm';
import AddressFormFields from '../../components/AddressFormFields';
import AddressCard from '../../components/AddressCard';

export default function AddressesPage() {
  const { showToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await addressService.getAddresses();
      setAddresses(response.data || []);
    } catch (error) {
      console.error('Fetch addresses error:', error);
      showToast(error.message || 'Failed to load addresses', 'error');
      setAddresses([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleDeleteAddress = async (addressId) => {
    const confirmed = await confirm({
      title: 'Delete Address',
      message: 'Are you sure you want to delete this address? This action cannot be undone.',
      type: 'danger',
    });
    
    if (!confirmed) return;

    try {
      await addressService.deleteAddress(addressId);
      setAddresses(prev => prev.filter(addr => addr.id !== addressId));
      showToast('Address deleted successfully', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to delete address', 'error');
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await addressService.setDefaultAddress(addressId);
      setAddresses(prev =>
        prev.map(addr => ({
          ...addr,
          is_default: addr.id === addressId
        }))
      );
      showToast('Default address updated', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to set default address', 'error');
    }
  };

  const handleSaveAddress = async (formData) => {
    try {
      const response = editingAddress
        ? await addressService.updateAddress(editingAddress.id, formData)
        : await addressService.createAddress(formData);
      const saved = response.data;

      setAddresses(prev => {
        // Only one address can be the default
        const others = prev.map(addr => (saved.is_default ? { ...addr, is_default: false } : addr));
        return editingAddress
          ? others.map(addr => (addr.id === saved.id ? saved : addr))
          : [saved, ...others];
      });
      showToast(`Address ${editingAddress ? 'updated' : 'added'} successfully`, 'success');
      setIsModalOpen(false);
      setEditingAddress(null);
    } catch (error) {
      showToast(error.message || 'Failed to save address', 'error');
    }
  };

  return (
    <div>
      {/* Confirm Modal */}
      <ConfirmModal {...confirmState} />
      
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Addresses</h1>
          <p className="text-gray-600 mt-1">Manage your shipping addresses</p>
        </div>
        <Button variant="primary" onClick={handleAddAddress}>
          + Add New Address
        </Button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-white rounded-lg border border-gray-200 p-6">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            </div>
          ))}
        </div>
      ) : !addresses || addresses.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No addresses saved</h3>
          <p className="text-gray-600 mb-4">Add your first shipping address to make checkout faster</p>
          <Button variant="primary" onClick={handleAddAddress}>
            Add Address
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {addresses.map(address => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => handleEditAddress(address)}
              onDelete={() => handleDeleteAddress(address.id)}
              onSetDefault={() => handleSetDefault(address.id)}
            />
          ))}
        </div>
      )}

      {/* Add/Edit Address Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAddress(null);
        }}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
        size="lg"
      >
        <AddressFormFields
          initialData={editingAddress}
          onSubmit={handleSaveAddress}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingAddress(null);
          }}
        />
      </Modal>
    </div>
  );
}
