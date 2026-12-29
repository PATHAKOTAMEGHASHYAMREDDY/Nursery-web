import { useState } from 'react';
import { useToast } from '../../../shared/context/ToastContext';
import { profileService } from '../../../shared/services/profileService';
import Button from '../../../shared/components/Button';
import Input from '../../../shared/components/Input';

export default function ChangePasswordPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.current_password) {
      newErrors.current_password = 'Current password is required';
    }

    if (!formData.new_password) {
      newErrors.new_password = 'New password is required';
    } else if (formData.new_password.length < 6) {
      newErrors.new_password = 'Password must be at least 6 characters';
    }

    if (!formData.confirm_password) {
      newErrors.confirm_password = 'Please confirm your new password';
    } else if (formData.new_password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match';
    }

    if (formData.current_password && formData.new_password && 
        formData.current_password === formData.new_password) {
      newErrors.new_password = 'New password must be different from current password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      await profileService.changePassword({
        current_password: formData.current_password,
        new_password: formData.new_password
      });

      showToast('Password changed successfully', 'success');
      
      // Reset form
      setFormData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (error) {
      const message = error.message || 'Failed to change password';
      showToast(message, 'error');
      
      // If current password is wrong, set error on that field
      if (message.toLowerCase().includes('current password')) {
        setErrors({ current_password: message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Change Password</h1>
        <p className="text-gray-600 mt-1">Update your password to keep your account secure</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Password */}
          <Input
            label="Current Password"
            name="current_password"
            type="password"
            value={formData.current_password}
            onChange={handleChange}
            error={errors.current_password}
            required
            placeholder="Enter your current password"
          />

          {/* New Password */}
          <Input
            label="New Password"
            name="new_password"
            type="password"
            value={formData.new_password}
            onChange={handleChange}
            error={errors.new_password}
            required
            placeholder="Enter your new password"
            helperText="Password must be at least 6 characters"
          />

          {/* Confirm Password */}
          <Input
            label="Confirm New Password"
            name="confirm_password"
            type="password"
            value={formData.confirm_password}
            onChange={handleChange}
            error={errors.confirm_password}
            required
            placeholder="Confirm your new password"
          />

          {/* Password Requirements */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Password Requirements:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li className="flex items-center gap-2">
                <span className={formData.new_password.length >= 6 ? 'text-green-600' : ''}>
                  {formData.new_password.length >= 6 ? '✓' : '○'}
                </span>
                At least 6 characters long
              </li>
              <li className="flex items-center gap-2">
                <span className={formData.new_password !== formData.current_password && formData.new_password ? 'text-green-600' : ''}>
                  {formData.new_password !== formData.current_password && formData.new_password ? '✓' : '○'}
                </span>
                Different from current password
              </li>
              <li className="flex items-center gap-2">
                <span className={formData.new_password === formData.confirm_password && formData.confirm_password ? 'text-green-600' : ''}>
                  {formData.new_password === formData.confirm_password && formData.confirm_password ? '✓' : '○'}
                </span>
                Passwords match
              </li>
            </ul>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              variant="primary"
              isLoading={loading}
              disabled={loading}
            >
              Change Password
            </Button>
          </div>
        </form>
      </div>

      {/* Security Tips */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-yellow-900 mb-2">🔒 Security Tips:</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Use a strong, unique password that you don't use elsewhere</li>
          <li>• Consider using a password manager to generate and store secure passwords</li>
          <li>• Never share your password with anyone</li>
          <li>• Change your password regularly for better security</li>
        </ul>
      </div>
    </div>
  );
}
