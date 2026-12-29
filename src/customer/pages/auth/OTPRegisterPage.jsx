import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { authService } from '../../../shared/services/authService';
import Button from '../../../shared/components/Button';
import Input from '../../../shared/components/Input';
import OTPInput from '../../../shared/components/OTPInput';

export default function OTPRegisterPage() {
  const [step, setStep] = useState('email'); // 'email', 'otp', or 'details'
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [resendTimer, setResendTimer] = useState(0);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateEmail = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDetails = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = 'Enter a valid 10-digit phone number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRequestOTP = async (e) => {
    e.preventDefault();

    if (!validateEmail()) return;

    setLoading(true);

    try {
      // Request OTP for email verification
      await authService.requestRegisterOTP(formData.email);

      setStep('otp');
      setResendTimer(60);
      showToast('Verification OTP sent to your email', 'success');
    } catch (err) {
      const errorMsg = err.message || 'Failed to send OTP';
      showToast(errorMsg, 'error');
      if (errorMsg.toLowerCase().includes('email')) {
        setErrors({ email: errorMsg });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otpValue) => {
    setLoading(true);

    try {
      // Verify OTP
      await authService.verifyRegisterOTP(formData.email, otpValue);
      
      showToast('Email verified! Please complete your registration', 'success');
      setStep('details');
    } catch (err) {
      const errorMsg = err.message || 'Invalid OTP';
      showToast(errorMsg, 'error');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRegistration = async (e) => {
    e.preventDefault();

    if (!validateDetails()) return;

    setLoading(true);

    try {
      const response = await authService.completeRegistration({
        email: formData.email,
        full_name: formData.full_name,
        phone: formData.phone,
        password: formData.password
      });

      // Login with the new account
      await login(response.user, response.token);
      
      showToast('Registration successful! Welcome to Green Nursery', 'success');
      // Go back to the page that asked for login (for example checkout)
      const from = location.state?.from;
      navigate(from ? `${from.pathname}${from.search || ''}` : '/', { replace: true });
    } catch (err) {
      const errorMsg = err.message || 'Registration failed';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;

    setLoading(true);

    try {
      await authService.resendOTP(formData.email, 'register');
      setResendTimer(60);
      setOtp('');
      showToast('New OTP sent to your email', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to resend OTP', 'error');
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
          <h2 className="text-3xl font-bold text-gray-900">
            {step === 'email' ? 'Create Account' : step === 'otp' ? 'Verify Email' : 'Complete Registration'}
          </h2>
          <p className="mt-2 text-gray-600">
            {step === 'email' 
              ? 'Enter your email to get started' 
              : step === 'otp'
              ? `Enter the OTP sent to ${formData.email}`
              : 'Fill in your details to complete registration'}
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-border-light shadow-lg p-6 sm:p-8">
          {step === 'email' ? (
            <form onSubmit={handleRequestOTP} className="space-y-5">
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
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={loading}
                disabled={loading}
              >
                Send OTP
              </Button>

              <div className="text-center">
                <span className="text-sm text-gray-600">Already have an account? </span>
                <Link to="/login" className="text-sm font-medium text-green-600 hover:text-green-700">
                  Login
                </Link>
              </div>
            </form>
          ) : step === 'otp' ? (
            <div className="space-y-6">
              <OTPInput
                length={6}
                value={otp}
                onChange={setOtp}
                onComplete={handleVerifyOTP}
                disabled={loading}
              />

              <div className="text-center space-y-2">
                <p className="text-sm text-gray-600">
                  Didn't receive the code?
                </p>
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={resendTimer > 0 || loading}
                  className="text-sm font-medium text-green-600 hover:text-green-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                </button>
              </div>

              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => {
                  setStep('email');
                  setOtp('');
                }}
                disabled={loading}
              >
                Change Email
              </Button>
            </div>
          ) : (
            <form onSubmit={handleCompleteRegistration} className="space-y-5">
              <Input
                label="Full Name"
                name="full_name"
                type="text"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                error={errors.full_name}
                disabled={loading}
              />

              <Input
                label="Phone Number"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                required
                error={errors.phone}
                disabled={loading}
                maxLength={10}
              />

              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                required
                error={errors.password}
                disabled={loading}
                helperText="Minimum 6 characters"
              />

              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                required
                error={errors.confirmPassword}
                disabled={loading}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={loading}
                disabled={loading}
              >
                Complete Registration
              </Button>
            </form>
          )}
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
