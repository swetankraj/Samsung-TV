// Content Card Component - Movie/Show poster card

import { useState } from 'react';
import type { ContentItem } from '../types/content';
import '../styles/ContentCard.css';

interface ContentCardProps {
  content: ContentItem;
  isFocused: boolean;
  onClick: () => void;
}

const ContentCard: React.FC<ContentCardProps> = ({
  content,
  isFocused,
  onClick,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getPosterUrl = (): string => {
    return content.images.poster || content.images.posterLandscape || '';
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div
      className={`content-card ${isFocused ? 'content-card-focused' : ''}`}
      onClick={onClick}
    >
      <div className="content-card-poster">
        {!imageError && (
          <img
            src={getPosterUrl()}
            alt={content.title}
            className={`content-card-image ${imageLoaded ? 'loaded' : ''}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            loading="lazy"
          />
        )}
        {imageError && (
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

      {/* Title overlay on focus */}
      {isFocused && (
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

