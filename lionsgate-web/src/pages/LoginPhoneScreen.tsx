// Login Phone Number Entry Screen - Email or Phone Entry with Virtual Keyboard

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VirtualKeyboard from '../components/VirtualKeyboard';
import { AuthService } from '../services/authService';
import { shouldSkipAPI, isDev } from '../config/devMode';
import '../styles/LoginPhoneScreen.css';

const LoginPhoneScreen: React.FC = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {}, []);

  const handleKeyPress = (key: string) => {
    const newValue = identifier.slice(0, cursorPosition) + key + identifier.slice(cursorPosition);
    setIdentifier(newValue);
    setCursorPosition(cursorPosition + 1);
  };

  const handleBackspace = () => {
    if (cursorPosition > 0) {
      setIdentifier(identifier.slice(0, cursorPosition - 1) + identifier.slice(cursorPosition));
      setCursorPosition(cursorPosition - 1);
    }
  };

  const handleArrowLeft = () => {
    setCursorPosition((prev) => Math.max(0, prev - 1));
  };

  const handleArrowRight = () => {
    setCursorPosition((prev) => Math.min(identifier.length, prev + 1));
  };

  const handleBack = () => {
    navigate('/activation');
  };

  const handleSendOTP = async () => {
    if (!identifier) {
      setError('Please enter your email or phone number');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // In dev mode, skip API and go directly to OTP screen
      if (shouldSkipAPI()) {
        console.log('[DEV MODE] Skipping signin API, identifier:', identifier);
        setTimeout(() => {
          navigate('/login/otp', {
            state: {
              identifier: identifier,
              session: 'dev-session-' + Date.now(),
              expiresIn: 120,
              maxAttempts: 5,
            },
          });
        }, 500);
        return;
      }

      // Production: Call new signin API
      const response = await AuthService.signIn(identifier);
      
      navigate('/login/otp', {
        state: {
          identifier: response.identifier,
          session: response.session,
          cognitoUsername: response.cognitoUsername,
          expiresIn: 120,
          maxAttempts: 5,
        },
      });
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
      setLoading(false);
    }
  };

  const handleLoginWithPassword = () => {
    navigate('/login/password');
  };

  const handleAutoFillDev = () => {
    setIdentifier('amishra@lionsgate.com');
    setCursorPosition('amishra@lionsgate.com'.length);
  };

  return (
    <div className="login-screen">
      {/* Header Row */}
      <div className="login-header-row">
        <h1 className="login-title">Log In to your account</h1>
        <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="login-logo" />
      </div>

      {/* Instruction Text */}
      <p className="login-instruction">
        Please enter your LionsgatePlay account details to log in
      </p>

      {/* Main Content Row */}
      <div className="login-main">
        {/* Left Side - Virtual Keyboard */}
        <div className="login-left">
          <VirtualKeyboard
            onKeyPress={handleKeyPress}
            onBackspace={handleBackspace}
            onSubmit={handleSendOTP}
            onBack={handleBack}
            onNext={handleSendOTP}
            onArrowLeft={handleArrowLeft}
            onArrowRight={handleArrowRight}
            isProcessing={loading}
            nextButtonText="SEND OTP"
          />

          {/* Footer Text */}
          <p className="login-footer">
            To create an account please visit https://lionsgateplay.com
          </p>
        </div>

        {/* Right Side - Input Field */}
        <div className="login-right">
          <h2 className="phone-entry-title">Enter Email or Phone Number</h2>
          
          <p className="phone-instruction">
            Enter your email address or phone number with country code
          </p>

          <div className="input-container input-active">
            <div className="input-display">
              {!identifier && <span className="input-placeholder">example@domain.com or +91XXXXXXXXXX</span>}
              <span className="input-text">
                {identifier.slice(0, cursorPosition)}
              </span>
              <span className="blinking-cursor">|</span>
              <span className="input-text">
                {identifier.slice(cursorPosition)}
              </span>
            </div>
          </div>

          {isDev() && (
            <div className="dev-mode-indicator">
              🔧 DEV MODE ACTIVE - Any email or phone number accepted
              <button 
                className="dev-autofill-btn" 
                onClick={handleAutoFillDev}
                type="button"
              >
                AUTO-FILL
              </button>
            </div>
          )}

          {error && (
            <div className="phone-error-message">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPhoneScreen;

