// Login Password Screen with Virtual Keyboard

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VirtualKeyboard from '../components/VirtualKeyboard';
import '../styles/LoginPasswordScreen.css';
import { shouldSkipAPI, isDev, getDevEmail, getDevPassword } from '../config/devMode';
import { AuthService } from '../services/authService';

type ActiveField = 'email' | 'password';

const LoginPasswordScreen: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeField, setActiveField] = useState<ActiveField>('email');
  const [cursorPosition, setCursorPosition] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {}, []);

  const handleKeyPress = (key: string) => {
    if (activeField === 'email') {
      setEmail((prev) => {
        const newValue = prev.slice(0, cursorPosition) + key + prev.slice(cursorPosition);
        setCursorPosition(cursorPosition + 1);
        return newValue;
      });
    } else {
      setPassword((prev) => {
        const newValue = prev.slice(0, cursorPosition) + key + prev.slice(cursorPosition);
        setCursorPosition(cursorPosition + 1);
        return newValue;
      });
    }
  };

  const handleBackspace = () => {
    if (activeField === 'email') {
      if (cursorPosition > 0) {
        setEmail((prev) => prev.slice(0, cursorPosition - 1) + prev.slice(cursorPosition));
        setCursorPosition(cursorPosition - 1);
      }
    } else {
      if (password.length === 0) {
        setActiveField('email');
        setCursorPosition(email.length);
      } else if (cursorPosition > 0) {
        setPassword((prev) => prev.slice(0, cursorPosition - 1) + prev.slice(cursorPosition));
        setCursorPosition(cursorPosition - 1);
      }
    }
  };

  const handleArrowLeft = () => {
    setCursorPosition((prev) => Math.max(0, prev - 1));
  };

  const handleArrowRight = () => {
    const currentValue = activeField === 'email' ? email : password;
    setCursorPosition((prev) => Math.min(currentValue.length, prev + 1));
  };

  // Update cursor position when switching fields
  const switchToEmail = () => {
    setActiveField('email');
    setCursorPosition(email.length);
  };

  const switchToPassword = () => {
    setActiveField('password');
    setCursorPosition(password.length);
  };

  const handleSubmit = () => {
    // Switch field or submit
    if (activeField === 'email' && email) {
      setActiveField('password');
    } else if (activeField === 'password' && password) {
      handleNext();
    }
  };

  const handleBack = () => {
    navigate('/activation');
  };

  const handleNext = async () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Dev mode: accept dummy credentials
      if (shouldSkipAPI()) {
        console.log('[DEV MODE] Login attempt:', { email, password });
        if (email === getDevEmail() && password === getDevPassword()) {
          console.log('[DEV MODE] Login successful');
          
          // Save dummy auth data to pass authentication check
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
          setError(`Invalid credentials. Dev: ${getDevEmail()} / ${getDevPassword()}`);
          setLoading(false);
        }
        return;
      }

      // Production: Call actual API
      console.log('Login attempt:', { email, password });
      
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // Navigate to home (in real app, this happens after successful API call)
      navigate('/home');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setLoading(false);
    }
  };

  const handleAutoFillDev = () => {
    setEmail(getDevEmail());
    setPassword(getDevPassword());
    setCursorPosition(getDevPassword().length);
    setActiveField('password');
  };

  return (
    <div className="login-screen">
      {/* Header Row */}
      <div className="login-header-row">
        <h1 className="login-title">Log In</h1>
        <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="login-logo" />
      </div>

      {/* Instruction Text */}
      <p className="login-instruction">
        Enter your email or phone number
      </p>

      {/* Main Content Row */}
      <div className="login-main">
        {/* Left Side - Virtual Keyboard */}
        <div className="login-left">
          <VirtualKeyboard
            onKeyPress={handleKeyPress}
            onBackspace={handleBackspace}
            onSubmit={handleSubmit}
            onBack={handleBack}
            onNext={handleNext}
            onArrowLeft={handleArrowLeft}
            onArrowRight={handleArrowRight}
            isProcessing={loading}
          />

          {/* Footer Text */}
          <p className="login-footer">
            To create an account please visit https://lionsgateplay.com
          </p>
        </div>

        {/* Right Side - Input Fields */}
        <div className="login-right">
          <div
            className={`input-container ${activeField === 'email' ? 'input-active' : ''}`}
            onClick={switchToEmail}
          >
            <div className="input-display">
              {!email && activeField !== 'email' && <span className="input-placeholder">example@domain.com or 91XXXX</span>}
              <span className="input-text">
                {email.slice(0, cursorPosition)}
              </span>
              {activeField === 'email' && <span className="blinking-cursor">|</span>}
              <span className="input-text">
                {email.slice(cursorPosition)}
              </span>
            </div>
          </div>

          <div
            className={`input-container ${activeField === 'password' ? 'input-active' : ''}`}
            onClick={switchToPassword}
          >
            <div className="input-display">
              {!password && activeField !== 'password' && <span className="input-placeholder">Password</span>}
              <span className="input-text password-dots">
                {password.slice(0, cursorPosition).split('').map(() => '•').join('')}
              </span>
              {activeField === 'password' && <span className="blinking-cursor">|</span>}
              <span className="input-text password-dots">
                {password.slice(cursorPosition).split('').map(() => '•').join('')}
              </span>
            </div>
          </div>

          {isDev() && (
            <div className="dev-mode-indicator">
              🔧 DEV MODE - Email: {getDevEmail()} | Password: {getDevPassword()}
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
            <div className="error-message">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPasswordScreen;
