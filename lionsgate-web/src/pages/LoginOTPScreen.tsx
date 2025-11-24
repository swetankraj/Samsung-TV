// Login OTP Screen - OTP Entry Only

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import NumericKeypad from '../components/NumericKeypad';
import { AuthService } from '../services/authService';
import { shouldSkipAPI, getDevOTP, isDev } from '../config/devMode';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import '../styles/LoginOTPScreen.css';

const OTP_LENGTH = 6;
const RESEND_TIMER = 120; // 2 minutes
const MAX_RESEND_ATTEMPTS = 5;

type FocusZone = 'keypad' | 'verifyBtn';

const LoginOTPScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get data from navigation state
  const { identifier, session: initialSession, expiresIn } = location.state || {};
  
  // OTP state
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [session, setSession] = useState(initialSession || '');
  
  // Common state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCount, setResendCount] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(expiresIn || RESEND_TIMER);
  const [maxAttempts] = useState(MAX_RESEND_ATTEMPTS);
  const [focusZone, setFocusZone] = useState<FocusZone>('keypad');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useRemoteControl((keyCode) => {
    if (focusZone === 'verifyBtn') {
      switch (keyCode) {
        case RemoteKey.ARROW_LEFT:
          setFocusZone('keypad');
          break;
        case RemoteKey.ENTER:
          handleVerifyOTP(otp.join(''));
          break;
        case RemoteKey.BACK:
          setFocusZone('keypad');
          break;
      }
    }
  });

  useEffect(() => {
    // Redirect if no identifier provided
    if (!identifier) {
      navigate('/login/phone', { replace: true });
      return;
    }

    // Start timer
    startTimer();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [identifier, navigate]);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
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

  // Numeric Keypad handlers (for OTP)
  const handleOTPKeyPress = (key: string) => {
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

  const handleOTPBackspace = () => {
    const lastFilledIndex = otp.map((d, i) => d ? i : -1).filter(i => i >= 0).pop();
    if (lastFilledIndex !== undefined && lastFilledIndex >= 0) {
      const newOtp = [...otp];
      newOtp[lastFilledIndex] = '';
      setOtp(newOtp);
    }
  };

  const handleBack = () => {
    navigate('/login/phone');
  };

  const handleVerifyOTP = async (otpString: string) => {
    if (!session) {
      setError('Session expired. Please start again.');
      setTimeout(() => navigate('/login/phone'), 2000);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Dev mode: accept dummy OTP
      if (shouldSkipAPI()) {
        console.log('[DEV MODE] OTP entered:', otpString);
        if (otpString === getDevOTP()) {
          console.log('[DEV MODE] OTP verified successfully');
          
          const dummyAuthData = {
            token: 'dev-token-' + Date.now(),
            user: {
              firstName: 'Dev',
              lastName: 'User',
              globalUserId: 'dev-user-123',
              settings: {
                accountStatus: 'active'
              }
            }
          };
          
          AuthService.setAuthData(dummyAuthData);
          
          setTimeout(() => {
            navigate('/home', { replace: true });
          }, 500);
        } else {
          setError(`Invalid OTP. Dev mode OTP: ${getDevOTP()}`);
          setOtp(Array(OTP_LENGTH).fill(''));
          setLoading(false);
        }
        return;
      }

      // Production: Call new verify API
      const response = await AuthService.verifyOTPNew(identifier, otpString, session);
      
      if (response.accessToken) {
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

  const handleResendOTP = async () => {
    if (resendCount >= maxAttempts) {
      setError('Maximum resend attempts reached');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (shouldSkipAPI()) {
        console.log('[DEV MODE] Resending OTP');
        setOtp(Array(OTP_LENGTH).fill(''));
        setResendCount(resendCount + 1);
        setTimeRemaining(RESEND_TIMER);
        startTimer();
        setLoading(false);
        return;
      }

      // Production: Call signin API again
      const response = await AuthService.signIn(identifier);
      
      setSession(response.session);
      setResendCount(resendCount + 1);
      setOtp(Array(OTP_LENGTH).fill(''));
      setTimeRemaining(RESEND_TIMER);
      startTimer();
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
      setLoading(false);
    }
  };

  const handleNavigateRightFromKeypad = () => {
    setFocusZone('verifyBtn');
  };

  return (
    <div className="login-otp-screen">
      {/* Header Row */}
      <div className="otp-header-row">
        <h1 className="otp-title">Login to your account</h1>
        <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="otp-logo" />
      </div>

      {/* Instruction Text */}
      <p className="otp-subtitle">
        Please enter your LionsgatePlay account details to log in
      </p>

      {/* Main Content Row */}
      <div className="otp-main">
        {/* Left Side - Numeric Keypad */}
        <div className="otp-left">
          <NumericKeypad
            onKeyPress={handleOTPKeyPress}
            onBackspace={handleOTPBackspace}
            onResendOTP={handleResendOTP}
            canResend={timeRemaining === 0 && resendCount < maxAttempts}
            resendCount={resendCount}
            maxResendAttempts={maxAttempts}
            isActive={focusZone === 'keypad'}
            onNavigateRight={handleNavigateRightFromKeypad}
            onBackPress={handleBack}
          />
        </div>

        {/* Right Side - OTP Entry */}
        <div className="otp-right">
          <h2 className="otp-entry-title">Enter OTP</h2>
          
          <p className="otp-sent-message">
            We have sent a verification code to <strong>{identifier}</strong>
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

          <button 
            className={`verify-btn ${focusZone === 'verifyBtn' ? 'focused' : ''}`}
            onClick={() => handleVerifyOTP(otp.join(''))}
          >
            VERIFY
          </button>

          {isDev() && (
            <div className="dev-mode-indicator">
              🔧 DEV MODE - OTP: {getDevOTP()}
            </div>
          )}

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
