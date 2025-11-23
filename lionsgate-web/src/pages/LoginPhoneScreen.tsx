// Login Phone Number Entry Screen - Email or Phone Entry with Virtual Keyboard

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import VirtualKeyboard from '../components/VirtualKeyboard';
import { AuthService } from '../services/authService';
import { shouldSkipAPI, isDev } from '../config/devMode';
import { COUNTRY_DATA, DEFAULT_COUNTRY, type CountryData } from '../utils/countryData';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import '../styles/LoginPhoneScreen.css';

type FocusZone = 'keyboard' | 'countrySelector' | 'dropdown';

const LoginPhoneScreen: React.FC = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<CountryData>(DEFAULT_COUNTRY);
  const [inputType, setInputType] = useState<'email' | 'phone'>('email');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [focusZone, setFocusZone] = useState<FocusZone>('keyboard');
  const [highlightedCountryIndex, setHighlightedCountryIndex] = useState(0);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reset highlighted index when dropdown opens
    if (showCountryDropdown) {
      const index = COUNTRY_DATA.findIndex(c => c.code === country.code);
      setHighlightedCountryIndex(index >= 0 ? index : 0);
    }
  }, [showCountryDropdown, country.code]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (showCountryDropdown && dropdownRef.current) {
      const highlightedElement = dropdownRef.current.children[highlightedCountryIndex + 1] as HTMLElement; // +1 for header
      if (highlightedElement) {
        highlightedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedCountryIndex, showCountryDropdown]);

  useRemoteControl((keyCode) => {
    if (focusZone === 'keyboard') return; // Handled by VirtualKeyboard

    if (focusZone === 'countrySelector') {
      switch (keyCode) {
        case RemoteKey.ENTER:
          setShowCountryDropdown(true);
          setFocusZone('dropdown');
          break;
        case RemoteKey.ARROW_LEFT:
          setFocusZone('keyboard');
          break;
        case RemoteKey.BACK:
          setFocusZone('keyboard');
          break;
      }
    } else if (focusZone === 'dropdown') {
      switch (keyCode) {
        case RemoteKey.ARROW_UP:
          setHighlightedCountryIndex(prev => Math.max(0, prev - 1));
          break;
        case RemoteKey.ARROW_DOWN:
          setHighlightedCountryIndex(prev => Math.min(COUNTRY_DATA.length - 1, prev + 1));
          break;
        case RemoteKey.ENTER:
          setCountry(COUNTRY_DATA[highlightedCountryIndex]);
          setShowCountryDropdown(false);
          setFocusZone('countrySelector');
          break;
        case RemoteKey.BACK:
          setShowCountryDropdown(false);
          setFocusZone('countrySelector');
          break;
      }
    }
  });

  const handleKeyPress = (key: string) => {
    const newValue = identifier.slice(0, cursorPosition) + key + identifier.slice(cursorPosition);
    setIdentifier(newValue);
    setCursorPosition(cursorPosition + 1);

    // Check input type based on first character
    if (newValue.length > 0) {
      const firstChar = newValue.charAt(0);
      if (/[0-9]/.test(firstChar)) {
        setInputType('phone');
      } else {
        setInputType('email');
      }
    } else {
      setInputType('email');
    }
  };

  const handleBackspace = () => {
    if (cursorPosition > 0) {
      const newValue = identifier.slice(0, cursorPosition - 1) + identifier.slice(cursorPosition);
      setIdentifier(newValue);
      setCursorPosition(cursorPosition - 1);

      // Check input type based on first character
      if (newValue.length > 0) {
        const firstChar = newValue.charAt(0);
        if (/[0-9]/.test(firstChar)) {
          setInputType('phone');
        } else {
          setInputType('email');
        }
      } else {
        setInputType('email');
      }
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

    let finalIdentifier = identifier;

    if (inputType === 'phone') {
      const countryCodeDigits = country.code.replace('+', '');
      const fullNumberDigits = countryCodeDigits + identifier;
      
      if (fullNumberDigits.length < country.minLength || fullNumberDigits.length > country.maxLength) {
         const minDigits = country.minLength - countryCodeDigits.length;
         const maxDigits = country.maxLength - countryCodeDigits.length;
         
         if (minDigits === maxDigits) {
            setError(`Phone number must be ${minDigits} digits`);
         } else {
            setError(`Phone number must be between ${minDigits} and ${maxDigits} digits`);
         }
         return;
      }
      finalIdentifier = country.code + identifier;
    } else {
       if (!identifier.includes('@')) {
         setError('Invalid email address');
         return;
       }
    }

    setLoading(true);
    setError(null);

    try {
      // In dev mode, skip API and go directly to OTP screen
      if (shouldSkipAPI()) {
        console.log('[DEV MODE] Skipping signin API, identifier:', finalIdentifier);
        setTimeout(() => {
          navigate('/login/otp', {
            state: {
              identifier: finalIdentifier,
              session: 'dev-session-' + Date.now(),
              expiresIn: 120,
              maxAttempts: 5,
            },
          });
        }, 500);
        return;
      }

      // Production: Call new signin API
      const response = await AuthService.signIn(finalIdentifier);
      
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

  const handleAutoFillDev = () => {
    setIdentifier('amishra@lionsgate.com');
    setCursorPosition('amishra@lionsgate.com'.length);
  };

  const isValid = () => {
    if (!identifier) return false;
    
    if (inputType === 'phone') {
      const countryCodeDigits = country.code.replace('+', '');
      const fullNumberDigits = countryCodeDigits + identifier;
      return fullNumberDigits.length >= country.minLength && fullNumberDigits.length <= country.maxLength;
    } else {
      return identifier.includes('@');
    }
  };

  const handleNavigateRightFromKeyboard = () => {
    if (inputType === 'phone') {
      setFocusZone('countrySelector');
    }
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
            isNextDisabled={!isValid()}
            nextButtonText="SEND OTP"
            isActive={focusZone === 'keyboard'}
            onNavigateRight={handleNavigateRightFromKeyboard}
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
            {inputType === 'phone' && (
              <div 
                className={`country-prefix ${focusZone === 'countrySelector' ? 'focused' : ''}`} 
                onClick={() => {
                  setShowCountryDropdown(!showCountryDropdown);
                  setFocusZone(showCountryDropdown ? 'countrySelector' : 'dropdown');
                }}
              >
                <img src={country.flagPath} alt={country.name} className="country-flag-img" />
                <span className="country-code-text">{country.code}</span>
                <span className="dropdown-arrow">▼</span>
                {showCountryDropdown && (
                  <div className="country-dropdown" ref={dropdownRef}>
                    <div className="dropdown-header">Country code list</div>
                    {COUNTRY_DATA.map((c, index) => (
                      <div 
                        key={c.code} 
                        className={`country-option ${c.code === country.code ? 'selected' : ''} ${index === highlightedCountryIndex ? 'highlighted' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCountry(c);
                          setShowCountryDropdown(false);
                          setFocusZone('countrySelector');
                        }}
                      >
                        <img src={c.flagPath} alt={c.name} className="option-flag-img" />
                        <span className="option-name">{c.name}</span>
                        <span className="option-code">{c.code}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="input-display">
              {!identifier && <span className="input-placeholder">example@domain.com or 9XXXXXXXXX</span>}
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

