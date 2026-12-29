import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/hooks/useAuth';
import { useToast } from '../../../shared/hooks/useToast';
import Button from '../../../shared/components/Button';
import Input from '../../../shared/components/Input';
import ChangePasswordForm from '../../components/ChangePasswordForm';
import { isValidEmail } from '../../../shared/utils/validators';

const VendorLoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const result = await login(formData, true); // isVendor = true

      if (result.success) {
        showToast('Welcome back!', 'success');
        // Go back to the vendor page that asked for login
        const from = location.state?.from;
        navigate(from ? `${from.pathname}${from.search || ''}` : '/vendor/dashboard', { replace: true });
      } else {
        showToast(result.message || 'Login failed', 'error');
      }
    } catch (error) {
      showToast(error.message || 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChanged = (email) => {
    setFormData({ email, password: '' });
    setErrors({});
    setChangingPassword(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center leaf-page from-purple-100 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800">
            {changingPassword ? 'Change Password' : 'Vendor Login'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {changingPassword
              ? 'Enter your current password and choose a new one'
              : 'Sign in to access your vendor dashboard'}
          </p>
        </div>

        {/* Form */}
        {changingPassword ? (
          <ChangePasswordForm
            initialEmail={formData.email}
            onDone={handlePasswordChanged}
            onCancel={() => setChangingPassword(false)}
          />
        ) : (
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
                required
              />

              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                placeholder="Enter your password"
                required
              />
            </div>

            <div className="flex items-center">
              <input
                id="show-password"
                name="show-password"
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
              />
              <label htmlFor="show-password" className="ml-2 block text-sm text-secondary-700">
                Show password
              </label>
            </div>

            <Button type="submit" variant="primary" fullWidth isLoading={loading}>
              Sign In to Dashboard
            </Button>

            <Button type="button" variant="outline" fullWidth onClick={() => setChangingPassword(true)} disabled={loading}>
              Change Password
            </Button>

            <p className="text-center text-sm text-secondary-600">
              <Link to="/" className="font-medium text-primary-600 hover:text-primary-700">
                ← Back to customer site
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default VendorLoginPage;
