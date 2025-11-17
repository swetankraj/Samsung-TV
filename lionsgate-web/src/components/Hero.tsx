// Hero Carousel Component - Big Hero Section with rotating banners

import { useState, useEffect } from 'react';
import type { ContentItem } from '../types/content';
import '../styles/Hero.css';

interface HeroProps {
  items: ContentItem[];
  autoRotate?: boolean;
  rotationInterval?: number;
  focusedIndex?: number;
  isFocused?: boolean;
  focusedButtonIndex?: number;
  isButtonFocused?: boolean;
  onItemClick?: (item: ContentItem) => void;
  onIndexChange?: (index: number) => void;
}

const Hero: React.FC<HeroProps> = ({
  items,
  autoRotate = true,
  rotationInterval = 7000,
  focusedIndex = 0,
  isFocused = false,
  focusedButtonIndex = 0,
  isButtonFocused = false,
  onItemClick,
  onIndexChange
}) => {
  const [currentIndex, setCurrentIndex] = useState(focusedIndex);

  // Sync local state with parent's focusedIndex when it changes
  useEffect(() => {
    if (focusedIndex >= 0 && focusedIndex < items.length) {
      setCurrentIndex(focusedIndex);
    }
  }, [focusedIndex, items.length]);

  useEffect(() => {
    // Pause auto-rotation ONLY when hero indicators are focused (not buttons)
    // This allows auto-scroll to work while buttons are visible
    if (!autoRotate || items.length <= 1 || isFocused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const nextIndex = (prev + 1) % items.length;
        // Notify parent about the auto-rotation change
        if (onIndexChange) {
          onIndexChange(nextIndex);
        }
        return nextIndex;
      });
    }, rotationInterval);

    return () => clearInterval(timer);
  }, [items.length, autoRotate, rotationInterval, isFocused, onIndexChange]);

  if (!items || items.length === 0) {
    return null;
  }

  const currentItem = items[currentIndex];

  // Use heroMainFullscreen for better quality, fallback to heroMain
  const heroImage = currentItem.images?.heroMainFullscreen || currentItem.images?.heroMain || '';
  console.log(`Hero Image for "${currentItem.title}":`, heroImage);

  const handlePlayClick = () => {
    if (onItemClick) {
      onItemClick(currentItem);
    }
  };

  return (
    <div className="hero-container">
      {/* Main Hero Background */}
      <div className="hero-background">
        {heroImage ? (
          <img
            src={heroImage}
            alt={currentItem.title}
            className="hero-image"
            loading="eager"
            onLoad={() => {
              console.log(`Hero image loaded successfully: ${currentItem.title}`);
            }}
            onError={(e) => {
              console.error(`Hero image failed to load for "${currentItem.title}":`, heroImage);
              console.error('Error event:', e);
            }}
          />
        ) : (
          <div style={{ 
            width: '100%', 
            height: '100%', 
            background: '#222',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '24px'
          }}>
            No Hero Image
          </div>
        )}
        <div className="hero-gradient" />
      </div>

      {/* Dot Indicators - Show focus state */}
      <div className={`hero-dot-indicators ${isFocused ? 'hero-indicators-focused' : ''}`}>
        {items.map((_, index) => (
          <button
            key={index}
            className={`hero-dot ${index === currentIndex ? 'hero-dot-active' : ''} ${
              isFocused && focusedIndex === index ? 'hero-dot-focused' : ''
            }`}
            onClick={() => {
              setCurrentIndex(index);
              if (onIndexChange) onIndexChange(index);
            }}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Action Buttons Overlay */}
      <div className="hero-action-buttons">
        {/* Play Button */}
        <button 
          className={`hero-action-btn ${isButtonFocused && focusedButtonIndex === 0 ? 'hero-action-btn-focused' : ''}`}
          onClick={handlePlayClick}
        >
          {isButtonFocused && focusedButtonIndex === 0 ? (
            <>
              <svg width="18" height="20" viewBox="0 0 55 62" fill="none" xmlns="http://www.w3.org/2000/svg" className="btn-icon">
                <path d="M3.334 60.367C2.31108 59.7778 1.46328 58.9271 0.877548 57.9022C0.291813 56.8773 -0.0107803 55.715 0.000797272 54.5346V6.71035C-0.0107803 5.52993 0.291813 4.36766 0.877548 3.34275C1.46328 2.31783 2.31108 1.46715 3.334 0.877933C4.31805 0.302992 5.43727 0 6.57697 0C7.71667 0 8.83588 0.302992 9.81994 0.877933L51.3469 24.7846C52.3643 25.3821 53.2079 26.2352 53.794 27.2592C54.3801 28.2832 54.6885 29.4426 54.6885 30.6225C54.6885 31.8024 54.3801 32.9618 53.794 33.9858C53.2079 35.0098 52.3643 35.8628 51.3469 36.4604L9.81994 60.3725C8.8354 60.9466 7.71593 61.2486 6.57623 61.2477C5.43653 61.2467 4.31757 60.9428 3.334 60.367Z" fill="currentColor"/>
              </svg>
              <span className="btn-text">PLAY NOW</span>
            </>
          ) : (
            <img src="/icons/play_button.svg" alt="Play" className="btn-icon-svg" />
          )}
        </button>
        
        {/* Trailer Button */}
        <button 
          className={`hero-action-btn ${isButtonFocused && focusedButtonIndex === 1 ? 'hero-action-btn-focused' : ''}`}
          onClick={() => console.log('Trailer clicked')}
        >
          {isButtonFocused && focusedButtonIndex === 1 ? (
            <>
              <svg width="24" height="16" viewBox="0 0 66 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="btn-icon">
                <path d="M48.125 4.375V35C48.125 36.1603 47.6641 37.2731 46.8436 38.0936C46.0231 38.9141 44.9103 39.375 43.75 39.375H4.375C3.21468 39.375 2.10188 38.9141 1.28141 38.0936C0.460936 37.2731 0 36.1603 0 35V4.375C0 3.21468 0.460936 2.10188 1.28141 1.28141C2.10188 0.460936 3.21468 0 4.375 0H43.75C44.9103 0 46.0231 0.460936 46.8436 1.28141C47.6641 2.10188 48.125 3.21468 48.125 4.375ZM63.9844 4.44336C63.6758 4.36784 63.3547 4.35852 63.0422 4.41602C62.7297 4.47352 62.433 4.59653 62.1715 4.77695L52.9867 10.8992C52.8369 10.9992 52.7141 11.1346 52.6292 11.2934C52.5443 11.4523 52.4999 11.6297 52.5 11.8098V27.5652C52.4999 27.7453 52.5443 27.9227 52.6292 28.0816C52.7141 28.2404 52.8369 28.3758 52.9867 28.4758L62.2234 34.6336C62.5692 34.8642 62.9734 34.9916 63.3889 35.0008C63.8044 35.01 64.2139 34.9006 64.5695 34.6855C64.8985 34.4764 65.1684 34.1863 65.3532 33.843C65.538 33.4998 65.6316 33.1148 65.625 32.725V6.5625C65.6252 6.07735 65.4642 5.60589 65.1672 5.22227C64.8702 4.83865 64.4541 4.56465 63.9844 4.44336Z" fill="currentColor"/>
              </svg>
              <span className="btn-text">WATCH TRAILER</span>
            </>
          ) : (
            <img src="/icons/trailer_button.svg" alt="Trailer" className="btn-icon-svg" />
          )}
        </button>
        
        {/* Info Button */}
        <button 
          className={`hero-action-btn ${isButtonFocused && focusedButtonIndex === 2 ? 'hero-action-btn-focused' : ''}`}
          onClick={() => console.log('Info clicked')}
        >
          {isButtonFocused && focusedButtonIndex === 2 ? (
            <>
              <svg width="20" height="20" viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg" className="btn-icon">
                <path d="M28.4375 0C22.8131 0 17.315 1.66783 12.6385 4.79258C7.96196 7.91734 4.31706 12.3587 2.16469 17.5549C0.0123215 22.7512 -0.550836 28.469 0.546431 33.9854C1.6437 39.5017 4.35211 44.5688 8.32916 48.5458C12.3062 52.5229 17.3733 55.2313 22.8896 56.3286C28.406 57.4258 34.1238 56.8627 39.3201 54.7103C44.5163 52.558 48.9577 48.913 52.0824 44.2365C55.2072 39.56 56.875 34.0619 56.875 28.4375C56.8671 20.8979 53.8684 13.6693 48.5371 8.33794C43.2057 3.0066 35.9772 0.00796201 28.4375 0ZM27.3438 13.125C27.9927 13.125 28.6271 13.3174 29.1667 13.678C29.7063 14.0385 30.1269 14.551 30.3752 15.1506C30.6236 15.7501 30.6886 16.4099 30.562 17.0464C30.4354 17.6829 30.1228 18.2676 29.664 18.7264C29.2051 19.1853 28.6204 19.4978 27.9839 19.6245C27.3474 19.7511 26.6877 19.6861 26.0881 19.4377C25.4885 19.1894 24.9761 18.7688 24.6155 18.2292C24.255 17.6896 24.0625 17.0552 24.0625 16.4062C24.0625 15.536 24.4082 14.7014 25.0236 14.0861C25.6389 13.4707 26.4735 13.125 27.3438 13.125ZM30.625 43.75C29.4647 43.75 28.3519 43.2891 27.5314 42.4686C26.7109 41.6481 26.25 40.5353 26.25 39.375V28.4375C25.6699 28.4375 25.1135 28.207 24.7032 27.7968C24.293 27.3866 24.0625 26.8302 24.0625 26.25C24.0625 25.6698 24.293 25.1134 24.7032 24.7032C25.1135 24.293 25.6699 24.0625 26.25 24.0625C27.4103 24.0625 28.5231 24.5234 29.3436 25.3439C30.1641 26.1644 30.625 27.2772 30.625 28.4375V39.375C31.2052 39.375 31.7616 39.6055 32.1718 40.0157C32.582 40.4259 32.8125 40.9823 32.8125 41.5625C32.8125 42.1427 32.582 42.6991 32.1718 43.1093C31.7616 43.5195 31.2052 43.75 30.625 43.75Z" fill="currentColor"/>
              </svg>
              <span className="btn-text">MORE INFO</span>
            </>
          ) : (
            <img src="/icons/info_button.svg" alt="Info" className="btn-icon-svg" />
          )}
        </button>
      </div>
    </div>
  );
};

export default Hero;

