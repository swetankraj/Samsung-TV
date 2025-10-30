// Login Phone Number Entry Screen (Step 1 of OTP login)

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VirtualKeyboard from '../components/VirtualKeyboard';
import { AuthService } from '../services/authService';
import '../styles/LoginPasswordScreen.css';

const LoginPhoneScreen: React.FC = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {}, []);

  const handleKeyPress = (key: string) => {
    // Only allow numbers and limited characters for phone
    if (/[0-9+\-\s]/.test(key)) {
      setPhone((prev) => prev + key);
    }
  };

  const handleBackspace = () => {
    setPhone((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    handleGenerateOTP();
  };

  const handleBack = () => {
    navigate('/activation');
  };

  const handleGenerateOTP = async () => {
    if (!phone || phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Generating OTP for phone:', phone);
      
      // Step 1: Validate phone number (optional, uses dev API)
      try {
        const validation = await AuthService.validatePhone(phone);
        console.log('Phone validation:', validation);
        
        if (!validation.isValidNumber) {
          setError('Invalid phone number. Please check and try again.');
          setLoading(false);
          return;
        }
      } catch (validationError) {
        // Validation failed, but continue anyway (dev API might be down)
        console.warn('Phone validation skipped:', validationError);
      }

      // Step 2: Generate OTP with encryption
      const otpResponse = await AuthService.generateOTP(phone, false);
      
      console.log('OTP Response:', otpResponse);
      
      if (otpResponse.status === 'success') {
        // Navigate to OTP entry screen
        navigate('/login/otp/verify', { 
          state: { 
            phone,
            trxId: otpResponse.request_trx_id,
            expiresIn: otpResponse.code_expiration_seconds,
            maxAttempts: otpResponse.max_deliveries_allowed,
          } 
        });
      } else {
        setError('Failed to send OTP. Please try again.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Generate OTP error:', err);
      setError(err.message || 'Failed to generate OTP. Please check your phone number.');
      setLoading(false);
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
            onSubmit={handleSubmit}
            onBack={handleBack}
            onNext={handleGenerateOTP}
            isProcessing={loading}
            nextButtonText="GENERATE OTP"
          />

          {/* Footer Text */}
          <p className="login-footer">
            To create an account please visit https://lionsgateplay.com
          </p>
        </div>

        {/* Right Side - Phone Input Field */}
        <div className="login-right">
          <div className="input-container input-active">
            <input
              type="tel"
              value={phone}
              placeholder="example@gmail.com"
              readOnly
            />
          </div>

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

export default LoginPhoneScreen;

