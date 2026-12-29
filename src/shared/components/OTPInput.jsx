import { useRef, useEffect, useState } from 'react';

export default function OTPInput({ length = 6, value = '', onChange, onComplete, error, disabled }) {
  const [otp, setOtp] = useState(Array(length).fill(''));
  const inputRefs = useRef([]);

  // Sync with external value
  useEffect(() => {
    if (value === '') {
      setOtp(Array(length).fill(''));
    } else if (value && value.length <= length) {
      const digits = value.split('');
      setOtp([...digits, ...Array(length - digits.length).fill('')]);
    }
  }, [value, length]);

  const handleChange = (index, inputValue) => {
    // Only allow digits
    if (inputValue && !/^\d$/.test(inputValue)) return;

    const newOtp = [...otp];
    newOtp[index] = inputValue;
    setOtp(newOtp);

    const otpString = newOtp.join('');
    onChange?.(otpString);

    // Auto-focus next input if digit entered
    if (inputValue && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Call onComplete when all digits filled
    const filledOtp = newOtp.filter(d => d !== '').join('');
    if (filledOtp.length === length) {
      onComplete?.(filledOtp);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const newOtp = [...otp];
      
      if (otp[index]) {
        // Clear current field
        newOtp[index] = '';
        setOtp(newOtp);
        onChange?.(newOtp.join(''));
      } else if (index > 0) {
        // Move to previous field and clear it
        newOtp[index - 1] = '';
        setOtp(newOtp);
        onChange?.(newOtp.join(''));
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    
    if (!pastedData) return;

    const digits = pastedData.split('');
    const newOtp = [...digits, ...Array(Math.max(0, length - digits.length)).fill('')];
    setOtp(newOtp);
    onChange?.(pastedData);

    // Focus appropriate input
    const focusIndex = Math.min(digits.length, length - 1);
    inputRefs.current[focusIndex]?.focus();

    // Call onComplete if all filled
    if (digits.length === length) {
      onComplete?.(pastedData);
    }
  };

  const handleFocus = (e) => {
    e.target.select();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="flex justify-center gap-2 sm:gap-3">
        {Array.from({ length }, (_, index) => (
          <input
            key={`otp-${index}`}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength="1"
            value={otp[index] || ''}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={handleFocus}
            disabled={disabled}
            autoComplete="off"
            aria-label={`Digit ${index + 1}`}
            style={{
              width: '48px',
              height: '56px',
              fontSize: '24px',
              fontWeight: 'bold',
              textAlign: 'center',
              border: `2px solid ${error ? '#ef4444' : '#d1d5db'}`,
              borderRadius: '8px',
              outline: 'none',
              transition: 'all 0.2s',
              backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
              color: '#111827',
              cursor: disabled ? 'not-allowed' : 'text',
            }}
            onFocusCapture={(e) => {
              if (!error) {
                e.target.style.borderColor = '#16a34a';
                e.target.style.boxShadow = '0 0 0 3px rgba(22, 163, 74, 0.1)';
              }
            }}
            onBlurCapture={(e) => {
              e.target.style.borderColor = error ? '#ef4444' : '#d1d5db';
              e.target.style.boxShadow = 'none';
            }}
          />
        ))}
      </div>
      {error && (
        <p className="text-sm text-red-600 text-center mt-2">{error}</p>
      )}
    </div>
  );
}
