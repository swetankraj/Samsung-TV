// Splash Screen Component - Plays video to completion before navigating

import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import '../styles/SplashScreen.css';

interface SplashScreenProps {
  videoUrl?: string;
  fallbackDuration?: number; // Duration when no video or video fails (milliseconds)
}

const SplashScreen: React.FC<SplashScreenProps> = ({ 
  videoUrl,
  fallbackDuration = 3000 // 3 seconds if no video
}) => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [navigationTarget, setNavigationTarget] = useState<string | null>(null);

  // Check authentication status periodically while video plays
  useEffect(() => {
    const checkAuthStatus = () => {
      const isAuthenticated = AuthService.isAuthenticated();
      setNavigationTarget(isAuthenticated ? '/home' : '/activation');
    };

    // Initial check
    checkAuthStatus();

    // Check every second while video is playing
    const interval = setInterval(() => {
      if (isVideoPlaying) {
        checkAuthStatus();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isVideoPlaying]);

  useEffect(() => {
    if (videoUrl && videoRef.current) {
      const video = videoRef.current;

      const handleVideoEnd = () => {
        console.log('Video ended, navigating to:', navigationTarget || '/activation');
        navigateToNext();
      };

      const handleVideoError = (err: any) => {
        console.error('Failed to play splash video:', err);
        // On error, wait fallback duration then navigate
        setTimeout(navigateToNext, fallbackDuration);
      };

      const handleVideoPlay = () => {
        setIsVideoPlaying(true);
        console.log('Video started playing');
      };

      video.addEventListener('ended', handleVideoEnd);
      video.addEventListener('error', handleVideoError);
      video.addEventListener('play', handleVideoPlay);
      
      // Try to play with sound first
      video.muted = false;
      video.play().catch((error) => {
        // If autoplay with sound fails, try muted
        console.log('Autoplay with sound failed, trying muted:', error.message);
        video.muted = true;
        setIsMuted(true);
        video.play().catch(handleVideoError);
      });

      return () => {
        video.removeEventListener('ended', handleVideoEnd);
        video.removeEventListener('error', handleVideoError);
        video.removeEventListener('play', handleVideoPlay);
      };
    } else {
      // No video - wait fallback duration then navigate
      console.log('No video URL, using fallback duration');
      setTimeout(navigateToNext, fallbackDuration);
    }
  }, [videoUrl, fallbackDuration]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle keyboard/remote control input for unmuting
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Unmute on Enter/OK button press
      if ((e.key === 'Enter' || e.keyCode === 13) && isMuted && videoRef.current) {
        videoRef.current.muted = false;
        setIsMuted(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isMuted]);

  const navigateToNext = () => {
    // Use the pre-determined navigation target based on auth status checks during video playback
    const target = navigationTarget || '/activation';
    navigate(target, { replace: true });
  };

  const handleVideoClick = () => {
    if (videoRef.current && isMuted) {
      videoRef.current.muted = false;
      setIsMuted(false);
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
    <div className="splash-screen" onClick={handleVideoClick}>
      <video
        ref={videoRef}
        className="splash-video"
        src={videoUrl}
        playsInline
        preload="auto"
      />
    </div>
  );
};

export default SplashScreen;
