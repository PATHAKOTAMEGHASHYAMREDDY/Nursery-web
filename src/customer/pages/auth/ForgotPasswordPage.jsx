import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../../shared/context/ToastContext';
import { authService } from '../../../shared/services/authService';
import Button from '../../../shared/components/Button';
import Input from '../../../shared/components/Input';
import OTPInput from '../../../shared/components/OTPInput';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState('email'); // 'email', 'otp', or 'reset'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [resendTimer, setResendTimer] = useState(0);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!email) {
      setErrors({ email: 'Email is required' });
      return;
    }

    setLoading(true);

    try {
      await authService.forgotPassword(email);
      setStep('otp');
      setResendTimer(60);
      showToast('OTP sent to your email', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otpValue) => {
    setLoading(true);

    try {
      // Check the OTP with the server; it is used up only when the password is reset
      await authService.verifyResetOTP(email, otpValue);
      setOtp(otpValue);
      setStep('reset');
      showToast('OTP verified successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Invalid OTP', 'error');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!newPassword) {
      setErrors({ newPassword: 'Password is required' });
      return;
    }

    if (newPassword.length < 6) {
      setErrors({ newPassword: 'Password must be at least 6 characters' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(email, otp, newPassword);
      showToast('Password reset successful! Please login with your new password', 'success');
      navigate('/login');
    } catch (err) {
      showToast(err.message || 'Failed to reset password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;

    setLoading(true);

    try {
      await authService.resendOTP(email, 'reset');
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
            {step === 'email' ? 'Forgot Password?' : 
             step === 'otp' ? 'Verify OTP' : 
             'Reset Password'}
          </h2>
          <p className="mt-2 text-gray-600">
            {step === 'email' 
              ? 'Enter your email to receive a password reset OTP' 
              : step === 'otp'
              ? `Enter the OTP sent to ${email}`
              : 'Create a new password for your account'}
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-border-light shadow-lg p-6 sm:p-8">
          {step === 'email' && (
            <form onSubmit={handleRequestOTP} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors({});
                }}
                placeholder="your@email.com"
                required
                error={errors.email}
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
                Send Reset OTP
              </Button>

              <div className="text-center">
                <Link to="/login" className="text-sm text-green-600 hover:text-green-700">
                  Back to Login
                </Link>
              </div>
            </form>
          )}

          {step === 'otp' && (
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
                  setErrors({});
                }}
                disabled={loading}
              >
                Change Email
              </Button>
            </div>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-green-800 text-center">
                  ✓ OTP Verified Successfully
                </p>
              </div>

              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setErrors({});
                }}
                placeholder="At least 6 characters"
                required
                error={errors.newPassword}
                disabled={loading}
                helperText="Minimum 6 characters"
              />

              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors({});
                }}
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
                Reset Password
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
