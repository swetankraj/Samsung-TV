// Login OTP Screen with Numeric Keypad

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import NumericKeypad from '../components/NumericKeypad';
import { AuthService } from '../services/authService';
import '../styles/LoginOTPScreen.css';

const OTP_LENGTH = 6;
const RESEND_TIMER = 120; // 2 minutes
const MAX_RESEND_ATTEMPTS = 5;

const LoginOTPScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as any;
  
  const [phone] = useState(state?.phone || '8104568783');
  const [trxId] = useState(state?.trxId || '');
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  
  const [, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCount, setResendCount] = useState(1);
  const [timeRemaining, setTimeRemaining] = useState(state?.expiresIn || RESEND_TIMER);
  const [maxAttempts] = useState(state?.maxAttempts || MAX_RESEND_ATTEMPTS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    
    // Start timer
    startTimer();
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    setTimeRemaining(RESEND_TIMER);
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev: number) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h:${minutes}m:${secs}s`;
  };

  const handleKeyPress = (key: string) => {
    // Find first empty position
    const emptyIndex = otp.findIndex((digit) => !digit);
    if (emptyIndex !== -1) {
      const newOtp = [...otp];
      newOtp[emptyIndex] = key;
      setOtp(newOtp);
      
      // If all filled, auto-submit
      if (emptyIndex === OTP_LENGTH - 1) {
        setTimeout(() => {
          handleVerifyOTP(newOtp.join(''));
        }, 500);
      }
    }
  };

  const handleBackspace = () => {
    // Find last filled position
    const lastFilledIndex = otp.map((d, i) => d ? i : -1).filter(i => i >= 0).pop();
    if (lastFilledIndex !== undefined && lastFilledIndex >= 0) {
      const newOtp = [...otp];
      newOtp[lastFilledIndex] = '';
      setOtp(newOtp);
    }
  };

  const handleResendOTP = async () => {
    if (resendCount >= maxAttempts) {
      setError('Maximum resend attempts reached');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call resend OTP API
      const otpResponse = await AuthService.generateOTP(phone, true);
      
      if (otpResponse.status === 'success') {
        setResendCount(otpResponse.total_attempts);
        setOtp(Array(OTP_LENGTH).fill(''));
        setTimeRemaining(otpResponse.code_expiration_seconds);
        startTimer();
        setLoading(false);
      } else {
        setError('Failed to resend OTP');
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otpString: string) => {
    if (!trxId) {
      setError('Session expired. Please start again.');
      setTimeout(() => navigate('/login/otp'), 2000);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call verify OTP API
      const response = await AuthService.verifyOTP(phone, otpString, trxId);
      
      if (response.token) {
        // Success - navigate to home
        console.log('Login successful!');
        navigate('/home', { replace: true });
      } else {
        setError('Login failed. Please try again.');
        setOtp(Array(OTP_LENGTH).fill(''));
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
      setOtp(Array(OTP_LENGTH).fill(''));
      setLoading(false);
    }
  };

  const handleLoginWithPassword = () => {
    navigate('/login/password');
  };

  return (
    <div className="login-otp-screen">
      {/* Header Row */}
      <div className="otp-header-row">
        <div className="otp-header-left">
          <h1 className="otp-title">Log In to your account</h1>
          <p className="otp-subtitle">
            Please enter your LionsgatePlay account details to log in
          </p>
        </div>
        <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="otp-logo" />
      </div>

      {/* Main Content Row */}
      <div className="otp-main">
        {/* Left Side - Numeric Keypad */}
        <div className="otp-left">
          <NumericKeypad
            onKeyPress={handleKeyPress}
            onBackspace={handleBackspace}
            onResendOTP={handleResendOTP}
            onLoginWithPassword={handleLoginWithPassword}
            canResend={timeRemaining === 0 && resendCount < maxAttempts}
            resendCount={resendCount}
            maxResendAttempts={maxAttempts}
          />
        </div>

        {/* Right Side - OTP Input */}
        <div className="otp-right">
          <h2 className="otp-entry-title">Enter OTP</h2>
          
          <p className="otp-sent-message">
            We have sent a verification code to:<br />
            <strong>{phone}</strong>
          </p>

          {/* OTP Boxes */}
          <div className="otp-boxes">
            {otp.map((digit, index) => (
              <div key={index} className="otp-box">
                {digit}
              </div>
            ))}
          </div>

          {/* Timer */}
          <p className="otp-timer">
            {timeRemaining > 0
              ? `You can request new OTP in ${formatTime(timeRemaining)}`
              : 'You can resend OTP now'}
          </p>

          {error && (
            <div className="otp-error-message">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginOTPScreen;
