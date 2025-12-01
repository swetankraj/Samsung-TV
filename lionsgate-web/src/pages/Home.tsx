// Home Screen - Loads the main Lionsgate Play web app in iframe

import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import { WEB_APP_URL } from '../utils/constants';
import '../styles/Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Handle remote control - forward keys to iframe
  useRemoteControl((keyCode) => {
    // Special handling for back/exit keys
  // @ts-expect-error Suppress type incompatibility between keyCode and RemoteKey enum values
    if (keyCode === RemoteKey.EXIT || keyCode === RemoteKey.HOME) {
      // Handle app exit
      console.log('Exit/Home key pressed');
      // Optionally show exit confirmation
    }

    // All other keys are automatically passed to iframe via normal browser behavior
  });

  useEffect(() => {
    // Verify authentication
    if (!AuthService.isAuthenticated()) {
      console.log('Not authenticated, redirecting to activation');
      navigate('/activation', { replace: true });
      return;
    }

    // Get user data
    const userData = AuthService.getUserData();
    console.log('User data:', userData);
  }, [navigate]);

  const handleIframeLoad = () => {
    console.log('Iframe loaded successfully');
    setLoading(false);
    setError(null);
  };

  const handleIframeError = () => {
    console.error('Failed to load iframe');
    setError('Failed to load content. Please check your internet connection.');
    setLoading(false);
  };

  if (error) {
    return (
      <div className="home-screen error">
        <div className="error-content">
          <p className="error-text">{error}</p>
          <button
            className="retry-button focused"
            onClick={() => window.location.reload()}
          >
            RELOAD
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-screen">
      {/* Loading overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading Lionsgate Play...</p>
        </div>
      )}

      {/* Main iframe - loads the actual web app */}
      <iframe
        ref={iframeRef}
        id="lionsgate-iframe"
        className="lionsgate-iframe"
        src={WEB_APP_URL}
        title="Lionsgate Play"
        allow="autoplay; fullscreen; encrypted-media"
        onLoad={handleIframeLoad}
        onError={handleIframeError}
      />
    </div>
  );
};

export default Home;

