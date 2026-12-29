import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../shared/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { authService } from '../../../shared/services/authService';
import Button from '../../../shared/components/Button';
import Input from '../../../shared/components/Input';
import OTPInput from '../../../shared/components/OTPInput';

export default function OTPLoginPage() {
  const [step, setStep] = useState('email'); // 'email' or 'otp'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Email is required');
      return;
    }

    setLoading(true);

    try {
      await authService.requestLoginOTP(email);
      setStep('otp');
      setResendTimer(60);
      showToast('If an account exists with this email, an OTP has been sent', 'success');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
      showToast(err.response?.data?.message || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otpValue) => {
    setError('');
    setLoading(true);

    try {
      const response = await authService.verifyLoginOTP(email, otpValue);
      
      // Store token and user data
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Update auth context
      login(response.user, response.token);
      
      showToast('Login successful!', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Invalid OTP';
      setError(errorMsg);
      showToast(errorMsg, 'error');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    setError('');

    try {
      await authService.resendOTP(email, 'login');
      setResendTimer(60);
      setOtp('');
      showToast('If an account exists with this email, a new OTP has been sent', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to resend OTP', 'error');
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
            {step === 'email' ? 'Welcome Back' : 'Enter OTP'}
          </h2>
          <p className="mt-2 text-gray-600">
            {step === 'email' 
              ? 'Enter your email to receive a login OTP' 
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-border-light shadow-lg p-6 sm:p-8">
          {step === 'email' ? (
            <form onSubmit={handleRequestOTP} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="your@email.com"
                required
                error={error}
                disabled={loading}
                autoFocus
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
                <span className="text-sm text-gray-600">Don't have an account? </span>
                <Link to="/register" className="text-sm font-medium text-green-600 hover:text-green-700">
                  Register
                </Link>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <OTPInput
                length={6}
                value={otp}
                onChange={setOtp}
                onComplete={handleVerifyOTP}
                error={error}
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
                  setError('');
                }}
                disabled={loading}
              >
                Change Email
              </Button>
            </div>
          )}
        </div>

        {/* Footer Links */}
        <div className="mt-6 text-center space-y-2">
          <Link to="/forgot-password" className="text-sm text-green-600 hover:text-green-700 block">
            Forgot Password?
          </Link>
          <Link to="/" className="text-sm text-gray-600 hover:text-gray-900 block">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
