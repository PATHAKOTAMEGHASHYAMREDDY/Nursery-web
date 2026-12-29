import { useState } from 'react';
import PropTypes from 'prop-types';
import axiosInstance from '../../shared/api/axios';
import { useToast } from '../../shared/hooks/useToast';
import Button from '../../shared/components/Button';
import Input from '../../shared/components/Input';
import { isValidEmail } from '../../shared/utils/validators';
import { VALIDATION } from '../../shared/constants/config';

/** Lets the vendor change the password from the login page, with the current password */
const ChangePasswordForm = ({ initialEmail = '', onDone, onCancel }) => {
  const [formData, setFormData] = useState({
    email: initialEmail,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const { showToast } = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const { email, currentPassword, newPassword, confirmPassword } = formData;
    const newErrors = {};

    if (!isValidEmail(email)) newErrors.email = 'Enter a valid email address';
    if (!currentPassword) newErrors.currentPassword = 'Current password is required';

    if (newPassword.length < VALIDATION.minPasswordLength) {
      newErrors.newPassword = `Password must be at least ${VALIDATION.minPasswordLength} characters`;
    } else if (newPassword === currentPassword) {
      newErrors.newPassword = 'New password must be different from the current password';
    }

    if (confirmPassword !== newPassword) newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !validate()) return;

    setLoading(true);
    try {
      const { email, currentPassword, newPassword } = formData;
      await axiosInstance.post('/vendor/auth/change-password', { email, currentPassword, newPassword });
      showToast('Password changed. Please log in with your new password.', 'success');
      onDone(email);
    } catch (error) {
      const message = error.message || 'Could not change the password';
      if (error.status === 401) {
        setErrors({ currentPassword: message });
      } else {
        showToast(message, 'error');
      }
      setLoading(false);
    }
  };

  const passwordType = showPasswords ? 'text' : 'password';

  return (
    <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow-xl" onSubmit={handleSubmit}>
      <div className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="Enter your email"
          autoComplete="username"
          required
        />
        <Input
          label="Current Password"
          type={passwordType}
          name="currentPassword"
          value={formData.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
          placeholder="Enter your current password"
          autoComplete="current-password"
          required
        />
        <Input
          label="New Password"
          type={passwordType}
          name="newPassword"
          value={formData.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
          placeholder="Enter your new password"
          helperText={`At least ${VALIDATION.minPasswordLength} characters`}
          autoComplete="new-password"
          required
        />
        <Input
          label="Confirm New Password"
          type={passwordType}
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          placeholder="Enter your new password again"
          autoComplete="new-password"
          required
        />
      </div>

      <div className="flex items-center">
        <input
          id="show-passwords"
          type="checkbox"
          checked={showPasswords}
          onChange={(e) => setShowPasswords(e.target.checked)}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
        />
        <label htmlFor="show-passwords" className="ml-2 block text-sm text-secondary-700">
          Show passwords
        </label>
      </div>

      <Button type="submit" variant="primary" fullWidth isLoading={loading}>
        Save New Password
      </Button>
      <Button type="button" variant="outline" fullWidth onClick={onCancel} disabled={loading}>
        Back to Login
      </Button>
    </form>
  );
};

ChangePasswordForm.propTypes = {
  initialEmail: PropTypes.string,
  onDone: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default ChangePasswordForm;
