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

  // Determine rail type based on category
  const getRailType = (): 'top10' | 'horizontal' | 'vertical' => {
    const category = module.category?.toLowerCase() || '';
    const cType = module.style?.cType?.toLowerCase() || '';
    
    // Check for Top 10 rails
    if (category.includes('list5topw') || cType.includes('list5topw')) {
      return 'top10';
    }
    // Check for Horizontal/Organic rails
    if (category.includes('list5org') || cType.includes('list5org')) {
      return 'horizontal';
    }
    // Default to Vertical/Items rails
    return 'vertical';
  };

  const railType = getRailType();

  useEffect(() => {
    // Auto-scroll to keep focused card in view
    if (isFocused && railRef.current) {
      // Calculate card width dynamically based on viewport and rail type
      const viewportWidth = window.innerWidth;
      const cardWidthPercent = railType === 'horizontal' ? 0.25 : railType === 'top10' ? 0.16 : 0.13;
      const gapPercent = railType === 'horizontal' ? 0.010 : 0.008; // Reduced gaps
      
      const cardWidth = viewportWidth * cardWidthPercent;
      const gap = viewportWidth * gapPercent;
      const scrollPosition = (cardWidth + gap) * focusedCardIndex;
      
      railRef.current.scrollTo({
        left: scrollPosition - (viewportWidth * 0.05), // 5vw padding
        behavior: 'smooth',
      });
    }
  }, [focusedCardIndex, isFocused, railType]);

  return (
    <div className={`content-rail content-rail-${railType}`}>
      <div className="content-rail-header">
        <h2 className="content-rail-title">
          {module.title || `Module ${module.seq}`}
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
              railType={railType}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContentRail;

