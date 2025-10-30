// Hero Carousel Component - Large rotating banners

import { useState, useEffect } from 'react';
import type { ContentItem } from '../types/content';
import '../styles/Hero.css';

interface HeroProps {
  items: ContentItem[];
  autoRotate?: boolean;
  rotationInterval?: number;
}

const Hero: React.FC<HeroProps> = ({
  items,
  autoRotate = true,
  rotationInterval = 5000,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoRotate || items.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, rotationInterval);

    return () => clearInterval(timer);
  }, [items.length, autoRotate, rotationInterval]);

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];

  return (
    <div className="hero-container">
      <div className="hero-background">
        <img
          src={currentItem.images.heroMain || currentItem.images.heroMainFullscreen}
          alt={currentItem.title}
          className="hero-image"
        />
        <div className="hero-gradient" />
      </div>

      <div className="hero-content">
        <h1 className="hero-title">{currentItem.title}</h1>
        
        {/* Pagination dots */}
        <div className="hero-dots">
          {items.map((_, index) => (
            <div
              key={index}
              className={`hero-dot ${index === currentIndex ? 'hero-dot-active' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;

