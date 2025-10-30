// Login Password Screen with Virtual Keyboard

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import VirtualKeyboard from '../components/VirtualKeyboard';
import { useEffect } from 'react';
import '../styles/LoginPasswordScreen.css';

type ActiveField = 'email' | 'password';

const LoginPasswordScreen: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeField, setActiveField] = useState<ActiveField>('email');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {}, []);

  const handleKeyPress = (key: string) => {
    if (activeField === 'email') {
      setEmail((prev) => prev + key);
    } else {
      setPassword((prev) => prev + key);
    }
  };

  const handleBackspace = () => {
    if (activeField === 'email') {
      setEmail((prev) => prev.slice(0, -1));
    } else {
      setPassword((prev) => prev.slice(0, -1));
    }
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
      // TODO: Implement actual login API call
      // For now, just show success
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

  return (
    <div className="login-screen">
      {/* Header Row (logo only, right aligned) */}
      <div className="login-header-row">
        <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="login-logo" />
      </div>

      {/* Main Content Row */}
      <div className="login-main">
        {/* Left Side - Virtual Keyboard */}
        <div className="login-left">
          {/* Title and Instruction centered over the keyboard */}
          <div className="login-left-header">
            <h1 className="login-title">Log In</h1>
            <p className="login-instruction">Enter your email or phone number</p>
          </div>

          <VirtualKeyboard
            onKeyPress={handleKeyPress}
            onBackspace={handleBackspace}
            onSubmit={handleSubmit}
            onBack={handleBack}
            onNext={handleNext}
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
            onClick={() => setActiveField('email')}
          >
            <input
              type="text"
              value={email}
              placeholder="example@gmail.com"
              readOnly
            />
          </div>

          <div
            className={`input-container ${activeField === 'password' ? 'input-active' : ''}`}
            onClick={() => setActiveField('password')}
          >
            <input
              type="password"
              value={password}
              placeholder="Password"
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

export default LoginPasswordScreen;
