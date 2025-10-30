// Splash Screen Component - Always shows video for minimum duration

import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import '../styles/SplashScreen.css';

interface SplashScreenProps {
  videoUrl?: string;
  minDuration?: number; // Minimum duration in milliseconds
}

const SplashScreen: React.FC<SplashScreenProps> = ({ 
  videoUrl,
  minDuration = 3000 // 3 seconds minimum
}) => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();

    if (videoUrl && videoRef.current) {
      const video = videoRef.current;

      const handleVideoEnd = () => {
        checkTimeAndNavigate();
      };

      const handleVideoError = (err: any) => {
        console.error('Failed to play splash video:', err);
        // Still wait minimum duration even on error
        checkTimeAndNavigate();
      };

      video.addEventListener('ended', handleVideoEnd);
      video.addEventListener('error', handleVideoError);
      
      video.play().catch(handleVideoError);

      return () => {
        video.removeEventListener('ended', handleVideoEnd);
        video.removeEventListener('error', handleVideoError);
      };
    } else {
      // No video - still wait minimum duration
      setTimeout(checkTimeAndNavigate, minDuration);
    }
  }, [videoUrl, minDuration]); // eslint-disable-line react-hooks/exhaustive-deps

  const checkTimeAndNavigate = () => {
    const elapsed = Date.now() - startTimeRef.current;
    const remaining = Math.max(0, minDuration - elapsed);

    if (remaining > 0) {
      // Wait for remaining time
      setTimeout(() => {
        navigateToNext();
      }, remaining);
    } else {
      navigateToNext();
    }
  };

  const navigateToNext = () => {
    const isAuthenticated = AuthService.isAuthenticated();

    if (isAuthenticated) {
      navigate('/home', { replace: true });
    } else {
      navigate('/activation', { replace: true });
    }
  };

  if (!videoUrl) {
    // Show logo for minimum duration
    return (
      <div className="splash-screen">
        <div className="splash-logo">
          <img src="/lionsgate_play.svg" alt="Lionsgate Play" />
        </div>
      </div>
    );
  }

  return (
    <div className="splash-screen">
      <video
        ref={videoRef}
        className="splash-video"
        src={videoUrl}
        muted={true}
        playsInline
        preload="auto"
      />
    </div>
  );
};

export default SplashScreen;
