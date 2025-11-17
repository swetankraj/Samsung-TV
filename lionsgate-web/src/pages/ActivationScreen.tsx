// Activation Screen - Shows PIN and QR code for device activation

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { AuthService } from '../services/authService';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import { POLLING_CONFIG, WEB_APP_URL } from '../utils/constants';
import '../styles/ActivationScreen.css';
import '../styles/ActivationScreen.overrides.css';

const ActivationScreen: React.FC = () => {
  const navigate = useNavigate();
  const [pin, setPin] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activationUrl, setActivationUrl] = useState('');
  
  const [focusedButton, setFocusedButton] = useState<'password' | 'otp'>('password');
  
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollingAttempts = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle remote control navigation
  useRemoteControl((keyCode) => {
    switch (keyCode) {
      case RemoteKey.ARROW_LEFT:
        setFocusedButton('password');
        break;
      case RemoteKey.ARROW_RIGHT:
        setFocusedButton('otp');
        break;
      case RemoteKey.ENTER:
        handleButtonClick(focusedButton);
        break;
      case RemoteKey.BACK:
        navigate('/', { replace: true });
        break;
    }
  });

  useEffect(() => {
    initializeActivation();

    return () => {
      // Cleanup polling on unmount
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  // Auto-focus container when content is ready
  useEffect(() => {
    if (!loading && containerRef.current) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        containerRef.current?.focus();
      }, 100);
    }
  }, [loading]);

  const initializeActivation = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch logo and PIN in parallel
      const [response] = await Promise.all([
        AuthService.generatePin(),
      ]);

      console.log('Generated PIN:', response.pin);
      

      setPin(response.pin);
      setActivationUrl(`${WEB_APP_URL}/in/activate`);
      

      // Start polling for activation
      startPolling(response.pin);

      setLoading(false);
    } catch (err: any) {
      console.error('Failed to initialize activation:', err);
      setError('Failed to generate activation code. Please try again.');
      setLoading(false);
    }
  };

  const startPolling = (pinCode: string) => {
    // Reset attempts
    pollingAttempts.current = 0;

    // Poll immediately
    pollForActivation(pinCode);

    // Then poll at regular intervals
    pollingIntervalRef.current = setInterval(() => {
      pollForActivation(pinCode);
    }, POLLING_CONFIG.INTERVAL);
  };

  const pollForActivation = async (pinCode: string) => {
    try {
      pollingAttempts.current += 1;

      // Check if max attempts reached
      if (pollingAttempts.current > POLLING_CONFIG.MAX_ATTEMPTS) {
        handlePollingExpired();
        return;
      }

      const response = await AuthService.checkPinLogin(pinCode);

      // If we get here, login was successful
      if (response.token) {
        handleActivationSuccess();
      }
    } catch (err: any) {
      // Check if it's just pending (expected)
      if (err.message === 'PENDING') {
        // Continue polling
        console.log(`Polling attempt ${pollingAttempts.current}/${POLLING_CONFIG.MAX_ATTEMPTS}`);
        return;
      }

      // Other error
      console.error('Polling error:', err);
    }
  };

  const handleActivationSuccess = () => {
    console.log('Activation successful!');

    // Stop polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    // Navigate to home
    setTimeout(() => {
      navigate('/home', { replace: true });
    }, 500);
  };

  const handlePollingExpired = () => {
    console.log('PIN expired, generating new one');

    // Stop polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    // Generate new PIN
    setError('Activation code expired. Generating new code...');
    setTimeout(() => {
      initializeActivation();
    }, 2000);
  };

  const handleRetry = () => {
    initializeActivation();
  };

  const handleButtonClick = (button: 'password' | 'otp') => {
    if (button === 'password') {
      navigate('/login/password');
    } else {
      navigate('/login/phone'); // Changed from '/login/otp' to '/login/phone'
    }
  };

  if (loading) {
    return (
      <div className="activation-screen loading" ref={containerRef} tabIndex={0}>
        <div className="loading-spinner"></div>
        <p className="loading-text">Initializing activation...</p>
      </div>
    );
  }

  if (error && !pin) {
    return (
      <div className="activation-screen error" ref={containerRef} tabIndex={0}>
        <div className="error-content">
          <p className="error-text">{error}</p>
          <button className="retry-button focused" onClick={handleRetry}>
            RETRY
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="activation-screen" ref={containerRef} tabIndex={0}>
      {/* ROW 1: Title and Logo */}
      <div className="row row-header">
        <h1 className="activation-title">
          Follow the steps below on your<br />
          computer, mobile phone or tablet:
        </h1>
        <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="logo-top-right" />
      </div>

      {/* ROW 2: Steps (left 50%) and QR Code (right 50%) */}
      <div className="row row-content">
        {/* Left 50% - Steps */}
        <div className="content-left">
          {/* Step 1 */}
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <p className="step-text">Scan the QR code or go to this link:</p>
              <div className="activation-url">{activationUrl}</div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <p className="step-text">
                Sign Up or Log In to your LionsgatePlay account
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <p className="step-text">Enter the below activation code to log in:</p>
              <div className="activation-code">
                {pin.split('').map((char, index) => (
                  <div key={index} className="code-box">
                    {char}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Right 50% - QR Code */}
        <div className="content-right">
          <div className="qr-code-container">
            <QRCodeSVG
              value={activationUrl}
              size={Math.min(window.innerWidth * 0.26, 420)}
              level="H"
              includeMargin={false}
              bgColor="#ffffff"
              fgColor="#000000"
            />
          </div>
        </div>
      </div>

      {/* ROW 3: OR Divider */}
      <div className="row row-divider">
        <div className="divider">
          <span>OR</span>
        </div>
      </div>

      {/* ROW 4: Login Buttons (50% each) */}
      <div className="row row-buttons">
        <button 
          className={`btn btn-password ${focusedButton === 'password' ? 'focused' : ''}`}
          onClick={() => handleButtonClick('password')}
          onFocus={() => setFocusedButton('password')}
        >
          LOGIN WITH PASSWORD
        </button>
        <button 
          className={`btn btn-otp ${focusedButton === 'otp' ? 'focused' : ''}`}
          onClick={() => handleButtonClick('otp')}
          onFocus={() => setFocusedButton('otp')}
        >
          LOGIN WITH OTP
        </button>
      </div>
    </div>
  );
};

export default ActivationScreen;
