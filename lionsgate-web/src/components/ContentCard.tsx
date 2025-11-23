// Content Card Component - Movie/Show poster card

import { useState, useEffect, useRef } from 'react';
import type { ContentItem } from '../types/content';
import '../styles/ContentCard.css';

interface ContentCardProps {
  content: ContentItem;
  isFocused: boolean;
  onClick: () => void;
  railType?: 'top10' | 'horizontal' | 'vertical';
  index?: number;
}

const ContentCard: React.FC<ContentCardProps> = ({
  content,
  isFocused,
  onClick,
  railType = 'vertical',
  index = 0,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const MAX_RETRIES = 3; // Maximum number of retry attempts
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup retry timeout on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  const getPosterUrl = (): string => {
    let url = '';
    
    // Use landscape image for horizontal rails, portrait for others
    if (railType === 'horizontal') {
      url = content.images.posterLandscape || content.images.poster || '';
    } else {
      url = content.images.poster || content.images.posterLandscape || '';
    }
    
    console.log(`[${railType}] Image URL for "${content.title}":`, url);
    return url;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Get large number background for ALL Top 10 items (1-10)
  const getLargeNumberBg = (): string | null => {
    if (railType !== 'top10' || index >= 10) return null;
    
    // Array is 0-indexed, so index 0 = one.svg, index 1 = two.svg, etc.
    const numberIcons = [
      'one.svg', 'two.svg', 'three.svg', 'four.svg', 'five.svg',
      'six.svg', 'seven.svg', 'eight.svg', 'nine.svg', 'ten.svg'
    ];
    return `/icons/${numberIcons[index]}`;
  };

  const largeNumberBg = getLargeNumberBg();

  return (
    <div
      className={`content-card content-card-${railType} ${isFocused ? 'content-card-focused' : ''}`}
      onClick={onClick}
    >
      {/* Large Number Background for ALL Top 10 items (1-10) */}
      {largeNumberBg && (
        <div className="top10-large-number">
          <img src={largeNumberBg} alt={`#${index + 1}`} />
        </div>
      )}
      
      <div className="content-card-poster">
        {/* NO small badge for Top 10 items - all use large number backgrounds */}
        
        {!imageError && (
          <img
            src={`${getPosterUrl()}${retryCount > 0 ? `?retry=${retryCount}` : ''}`}
            alt={content.title}
            className={`content-card-image ${imageLoaded ? 'loaded' : ''}`}
            onLoad={() => {
              console.log(`Image loaded successfully: ${content.title}`);
              setImageLoaded(true);
              setRetryCount(0); // Reset retry count on success
            }}
            onError={() => {
              console.error(`Image load failed for "${content.title}" (Retry ${retryCount}/${MAX_RETRIES}):`, getPosterUrl());
              
              if (retryCount < MAX_RETRIES) {
                // Retry after a short delay
                retryTimeoutRef.current = setTimeout(() => {
                  console.log(`Retrying image load for "${content.title}"...`);
                  setRetryCount(prev => prev + 1);
                  setImageLoaded(false);
                }, 1000 * (retryCount + 1)); // Exponential backoff: 1s, 2s, 3s
              } else {
                // All retries failed, show placeholder
                console.error(`All retries failed for "${content.title}". Showing placeholder.`);
                setImageError(true);
              }
            }}
            loading="lazy"
          />
        )}
        {(imageError || !getPosterUrl()) && (
          <div className="content-card-placeholder">
            <span>{content.title}</span>
          </div>
        )}
        
        {/* Progress bar for continue watching */}
        {content.progress && content.progress.percentage > 0 && (
          <div className="content-card-progress">
            <div
              className="content-card-progress-bar"
              style={{ width: `${content.progress.percentage * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Title overlay on focus - ONLY for non-Top10 cards */}
      {isFocused && railType !== 'top10' && (
        <div className="content-card-info">
          <h3 className="content-card-title">{content.title}</h3>
          {content.duration && (
            <p className="content-card-meta">
              {formatDuration(content.duration.low)}
              {content.rating && ` • ${content.rating}/10`}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ContentCard;

