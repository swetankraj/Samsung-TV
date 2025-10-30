// Content Rail Component - Horizontal scrolling row of content

import { useRef, useEffect } from 'react';
import ContentCard from './ContentCard';
import type { Module } from '../types/content';
import '../styles/ContentRail.css';

interface ContentRailProps {
  module: Module;
  focusedCardIndex: number;
  isFocused: boolean;
  onCardClick: (index: number) => void;
}

const ContentRail: React.FC<ContentRailProps> = ({
  module,
  focusedCardIndex,
  isFocused,
  onCardClick,
}) => {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to keep focused card in view
    if (isFocused && railRef.current) {
      const cardWidth = 200; // approx width
      const gap = 16; // gap between cards
      const scrollPosition = (cardWidth + gap) * focusedCardIndex;
      
      railRef.current.scrollTo({
        left: scrollPosition - 100, // Keep some padding
        behavior: 'smooth',
      });
    }
  }, [focusedCardIndex, isFocused]);

  return (
    <div className="content-rail">
      <div className="content-rail-header">
        <h2 className="content-rail-title">
          {/* Use module ID to find title from layout */}
          {module.seq === 1 ? 'Top 10 in India' :
           module.seq === 2 ? 'Dangerous Animals' :
           module.seq === 3 ? 'Must Watch Now' :
           module.seq === 4 ? 'John Wick Universe' :
           module.seq === 5 ? 'Continue Watching' :
           module.seq === 6 ? 'Critically Acclaimed Gems' :
           module.seq === 7 ? 'Curated for You' :
           module.seq === 8 ? 'Behind Enemy Lines' :
           module.seq === 9 ? 'New Hollywood Tamil & Telugu Dubs' :
           module.seq === 10 ? 'South Stories' :
           module.seq === 11 ? 'This Week\'s Recommendations' :
           module.seq === 12 ? 'Superstar Trailer Vault' :
           module.seq === 13 ? 'Watch Next' :
           module.seq === 14 ? 'Coming Soon' :
           module.seq === 15 ? 'Top 10 Series' :
           'More Content'}
        </h2>
      </div>

      <div className="content-rail-scroll" ref={railRef}>
        <div className="content-rail-items">
          {module.titles.map((content, index) => (
            <ContentCard
              key={content.id}
              content={content}
              isFocused={isFocused && focusedCardIndex === index}
              onClick={() => onCardClick(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContentRail;

