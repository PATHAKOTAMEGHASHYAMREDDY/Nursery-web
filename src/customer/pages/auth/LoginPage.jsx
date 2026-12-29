import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/hooks/useAuth';
import { useToast } from '../../../shared/context/ToastContext';
import { authService } from '../../../shared/services/authService';
import Button from '../../../shared/components/Button';
import Input from '../../../shared/components/Input';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitDisabled, setSubmitDisabled] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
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

    if (!validateForm() || submitDisabled) return;

    setLoading(true);
    setSubmitDisabled(true);

    try {
      const response = await authService.loginWithPassword(formData.email, formData.password);

      if (response.success) {
        // Store user and token in AuthContext
        await login(response.user, response.token);
        
        showToast('Login successful! Welcome back', 'success');
        // Go back to the page that asked for login (for example checkout)
        const from = location.state?.from;
        navigate(from ? `${from.pathname}${from.search || ''}` : '/', { replace: true });
      } else {
        showToast(response.message || 'Login failed', 'error');
        setErrors({ password: response.message || 'Invalid credentials' });
        setSubmitDisabled(false);
      }
    } catch (err) {
      const errorMsg = err.message || 'Login failed';
      showToast(errorMsg, 'error');
      
      // Handle rate limit specifically
      if (err.status === 429) {
        setErrors({ email: 'Too many login attempts. Please wait a moment and try again.' });
        // Re-enable after 3 seconds
        setTimeout(() => setSubmitDisabled(false), 3000);
      } else {
        setErrors({ password: errorMsg });
        setSubmitDisabled(false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center leaf-page py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="text-3xl">🌿</div>
            <span className="text-2xl font-bold text-gray-900">Green Nursery</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
          <p className="mt-2 text-gray-600">Sign in to your account</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-border-light shadow-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
              error={errors.email}
              disabled={loading}
              autoComplete="email"
            />

            <Input
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              error={errors.password}
              disabled={loading}
              autoComplete="current-password"
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="show-password"
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="show-password" className="ml-2 block text-sm text-gray-700">
                  Show password
                </label>
              </div>

              <Link
                to="/forgot-password"
                className="text-sm font-medium text-green-600 hover:text-green-700"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={loading}
              disabled={loading || submitDisabled}
            >
              {submitDisabled ? 'Please wait...' : 'Sign In'}
            </Button>

            <div className="text-center">
              <span className="text-sm text-gray-600">Don't have an account? </span>
              <Link
                to="/register"
                state={location.state}
                className="text-sm font-medium text-green-600 hover:text-green-700"
              >
                Create Account
              </Link>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-gray-600 hover:text-gray-900">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
