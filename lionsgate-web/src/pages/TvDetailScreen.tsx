// TV Detail Screen - Shows detailed information about a movie or series

import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGetTitleDetailsQuery } from '../store/api/contentApi';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import {
  setFocusArea,
} from '../store/slices/navigationSlice';
import ContentCard from '../components/ContentCard';
import '../styles/TvDetailScreen.css';

const TvDetailScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const morelikeThisRef = useRef<HTMLDivElement>(null);
  
  // Get titleId from location state or URL params
  const titleId = location.state?.titleId || location.state?.id;
  
  // RTK Query - Fetch title details
  const { data: titleData, isLoading, isError } = useGetTitleDetailsQuery(titleId, {
    skip: !titleId,
  });

  const [focusedButtonIndex, setFocusedButtonIndex] = useState(0);
  const [focusedCardIndex, setFocusedCardIndex] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);

  // Navigation state from Redux
  const { focusArea } = useAppSelector((state) => state.navigation);

  useEffect(() => {
    // Set initial focus
    dispatch(setFocusArea('detail-buttons'));
    
    // Auto-focus container for remote control
    setTimeout(() => {
      containerRef.current?.focus();
    }, 100);
  }, [dispatch]);

  // Remote control navigation
  useRemoteControl((keyCode) => {
    if (!titleData) return;

    const isSeries = titleData.programType === 'series';
    // Series: Play, Replay, Episodes, Trailer, Add = 5 buttons
    // Movies: Play, Trailer, Add = 3 buttons (no Replay, no Episodes)
    const totalButtons = isSeries ? 5 : 3;
    const moreLikeContent = mockMoreLikeData; // In real app, this would come from API
    const maxCards = moreLikeContent.length;

    switch (keyCode) {
      case RemoteKey.ARROW_LEFT:
        if (focusArea === 'detail-buttons') {
          if (focusedButtonIndex > 0) {
            setFocusedButtonIndex(focusedButtonIndex - 1);
          }
        } else if (focusArea === 'detail-morelike') {
          if (focusedCardIndex > 0) {
            setFocusedCardIndex(focusedCardIndex - 1);
          }
        }
        break;

      case RemoteKey.ARROW_RIGHT:
        if (focusArea === 'detail-buttons') {
          if (focusedButtonIndex < totalButtons - 1) {
            setFocusedButtonIndex(focusedButtonIndex + 1);
          }
        } else if (focusArea === 'detail-morelike') {
          if (focusedCardIndex < maxCards - 1) {
            setFocusedCardIndex(focusedCardIndex + 1);
          }
        }
        break;

      case RemoteKey.ARROW_UP:
        if (focusArea === 'detail-morelike') {
          // Move back to buttons
          dispatch(setFocusArea('detail-buttons'));
        }
        break;

      case RemoteKey.ARROW_DOWN:
        if (focusArea === 'detail-buttons') {
          // Move to more like this section
          dispatch(setFocusArea('detail-morelike'));
          setFocusedCardIndex(0);
          
          // Scroll to more like this section
          setTimeout(() => {
            morelikeThisRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }, 100);
        }
        break;

      case RemoteKey.ENTER:
        if (focusArea === 'detail-buttons') {
          handleButtonClick(focusedButtonIndex);
        } else if (focusArea === 'detail-morelike') {
          handleMoreLikeClick(focusedCardIndex);
        }
        break;

      case RemoteKey.BACK:
        // Go back to previous screen
        navigate(-1);
        break;
    }
  });

  const handleButtonClick = (index: number) => {
    if (!titleData) return;

    const isSeries = titleData.programType === 'series';
    
    if (isSeries) {
      // Series buttons: Play, Replay, Episodes, Trailer, Add
      if (index === 0) {
        // Play button
        console.log('Playing:', titleData.title);
        navigate('/player', {
          state: {
            titleId: titleId,
            title: titleData.title,
            isTrailer: false,
          },
        });
      } else if (index === 1) {
        // Replay 10s button
        console.log('Replay 10s');
      } else if (index === 2) {
        // Episodes button
        console.log('Show episodes');
        // TODO: Navigate to episodes view or expand episodes section
      } else if (index === 3) {
        // Trailer button
        console.log('Playing trailer for:', titleData.title);
        navigate('/player', {
          state: {
            titleId: titleId,
            title: titleData.title,
            isTrailer: true,
          },
        });
      } else if (index === 4) {
        // Add to My List button
        console.log('Add to My List:', titleData.title);
        // TODO: Implement add to list functionality
      }
    } else {
      // Movie buttons: Play, Trailer, Add
      if (index === 0) {
        // Play button
        console.log('Playing:', titleData.title);
        navigate('/player', {
          state: {
            titleId: titleId,
            title: titleData.title,
            isTrailer: false,
          },
        });
      } else if (index === 1) {
        // Trailer button
        console.log('Playing trailer for:', titleData.title);
        navigate('/player', {
          state: {
            titleId: titleId,
            title: titleData.title,
            isTrailer: true,
          },
        });
      } else if (index === 2) {
        // Add to My List button
        console.log('Add to My List:', titleData.title);
        // TODO: Implement add to list functionality
      }
    }
  };

  const handleMoreLikeClick = (index: number) => {
    const content = mockMoreLikeData[index];
    if (content) {
      console.log('Navigating to:', content.title);
      // Navigate to this content's detail page
      navigate('/detail', {
        state: { titleId: content.id },
      });
    }
  };

  const formatLanguages = (languages: string[]): string => {
    return languages.map(lang => {
      const langMap: Record<string, string> = {
        en: 'English',
        hi: 'Hindi',
        es: 'Spanish',
        fr: 'French',
        de: 'German',
        ar: 'Arabic',
      };
      return langMap[lang] || lang.toUpperCase();
    }).join(', ');
  };

  const getSeasonInfo = (): string => {
    // For series, extract season info from mediaContent or other fields
    // This is a placeholder - adjust based on actual API structure
    if (titleData?.programType === 'series') {
      return '1 SEASON'; // TODO: Get from API
    }
    return '';
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}mins`;
    }
    return `${minutes}mins`;
  };

  const getDuration = (): string => {
    if (titleData?.programType === 'movie' && titleData?.mediaContent?.[0]?.content?.video?.duration) {
      return formatDuration(titleData.mediaContent[0].content.video.duration);
    }
    return '';
  };

  const hasWatchProgress = (): boolean => {
    // Check if user has watch progress
    // This would come from API or local storage
    // For now, only show for series
    return titleData?.programType === 'series'; // Placeholder - would check actual progress from API
  };

  const getProgress = (): { episode: string; timeLeft: string } => {
    // Get current watch progress
    // This would come from API
    return {
      episode: 'S1:E6',
      timeLeft: '5 Minutes Left',
    };
  };

  if (!titleId) {
    return (
      <div className="detail-screen-error">
        <p>No title selected</p>
        <button onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="detail-screen-loading">
        <div className="loading-spinner"></div>
        <p>Loading details...</p>
      </div>
    );
  }

  if (isError || !titleData) {
    return (
      <div className="detail-screen-error">
        <p>Failed to load content details</p>
        <button onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const isSeries = titleData.programType === 'series';
  const progress = getProgress();
  const shouldShowReplay = hasWatchProgress();

  return (
    <div className="detail-screen" ref={containerRef} tabIndex={0}>
      {/* Logo */}
      <img src="/lionsgate_play.svg" alt="Lionsgate Play" className="detail-logo" />

      {/* Main Content */}
      <div className="detail-content" ref={contentRef}>
        {/* Hero Section with Background */}
        <div className="detail-hero">
          <img
            src={titleData.images.heroMain || titleData.images.hero || ''}
            alt={titleData.title}
            className="detail-hero-image"
          />
          <div className="detail-hero-gradient" />
        </div>

        {/* Content Info Overlay */}
        <div className="detail-info-container">
          <div className="detail-info">
            {/* Title */}
            <h1 className="detail-title">{titleData.title}</h1>

            {/* Meta Info */}
            <div className="detail-meta">
              <span className="detail-year">{titleData.year}</span>
              {!isSeries && getDuration() && (
                <>
                  <span className="detail-separator">•</span>
                  <span className="detail-duration">{getDuration()}</span>
                </>
              )}
              {isSeries && (
                <>
                  <span className="detail-separator">•</span>
                  <span className="detail-season">{getSeasonInfo()}</span>
                </>
              )}
              {titleData.tagList?.genres && titleData.tagList.genres.length > 0 && (
                <>
                  {titleData.tagList.genres.map((genre) => (
                    <span key={genre}>
                      <span className="detail-separator">•</span>
                      <span className="detail-genre">{genre}</span>
                    </span>
                  ))}
                </>
              )}
              <span className="detail-separator">•</span>
              <span className="detail-rating">{titleData.ageRating}</span>
            </div>

            {/* Description */}
            <p className={`detail-description ${showFullDescription ? 'expanded' : ''}`}>
              {titleData.longDescription || titleData.description}
            </p>

            {/* Read More Button */}
            <button
              className="detail-read-more"
              onClick={() => setShowFullDescription(!showFullDescription)}
            >
              {showFullDescription ? 'READ LESS' : 'READ MORE'}
            </button>

            {/* Languages */}
            <div className="detail-languages">
              <span className="detail-languages-label">Languages:</span>{' '}
              <span className="detail-languages-list">{formatLanguages(titleData.languages)}</span>
            </div>

            {/* Progress Indicator (if watching) */}
            {shouldShowReplay && (
              <div className="detail-progress">
                <span className="detail-progress-episode">{progress.episode}</span>
                <div className="detail-progress-bar-container">
                  <div className="detail-progress-bar" style={{ width: '75%' }} />
                </div>
                <span className="detail-progress-time">{progress.timeLeft}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="detail-actions">
              {/* Play Button */}
              <button
                className={`detail-action-btn detail-play-btn ${
                  focusArea === 'detail-buttons' && focusedButtonIndex === 0 ? 'focused' : ''
                }`}
              >
                <svg width="18" height="20" viewBox="0 0 55 62" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.334 60.367C2.31108 59.7778 1.46328 58.9271 0.877548 57.9022C0.291813 56.8773 -0.0107803 55.715 0.000797272 54.5346V6.71035C-0.0107803 5.52993 0.291813 4.36766 0.877548 3.34275C1.46328 2.31783 2.31108 1.46715 3.334 0.877933C4.31805 0.302992 5.43727 0 6.57697 0C7.71667 0 8.83588 0.302992 9.81994 0.877933L51.3469 24.7846C52.3643 25.3821 53.2079 26.2352 53.794 27.2592C54.3801 28.2832 54.6885 29.4426 54.6885 30.6225C54.6885 31.8024 54.3801 32.9618 53.794 33.9858C53.2079 35.0098 52.3643 35.8628 51.3469 36.4604L9.81994 60.3725C8.8354 60.9466 7.71593 61.2486 6.57623 61.2477C5.43653 61.2467 4.31757 60.9428 3.334 60.367Z" fill="currentColor"/>
                </svg>
                {!isSeries && <span className="detail-play-text">PLAY NOW</span>}
              </button>

              {/* Replay 10s Button (only if watching) */}
              {shouldShowReplay && (
                <button
                  className={`detail-action-btn detail-replay-btn ${
                    focusArea === 'detail-buttons' && focusedButtonIndex === 1 ? 'focused' : ''
                  }`}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11.99 5V1L6.99 6L11.99 11V7C15.31 7 17.99 9.68 17.99 13C17.99 16.32 15.31 19 11.99 19C8.67 19 5.99 16.32 5.99 13H3.99C3.99 17.42 7.57 21 11.99 21C16.41 21 19.99 17.42 19.99 13C19.99 8.58 16.41 5 11.99 5Z" fill="currentColor"/>
                  </svg>
                  <span className="detail-replay-text">10</span>
                </button>
              )}

              {/* Episodes Button (for series) */}
              {isSeries && (
                <button
                  className={`detail-action-btn detail-episodes-btn ${
                    focusArea === 'detail-buttons' && focusedButtonIndex === 2 ? 'focused' : ''
                  }`}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 6H2V20C2 21.1 2.9 22 4 22H18V20H4V6ZM20 2H8C6.9 2 6 2.9 6 4V16C6 17.1 6.9 18 8 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H8V4H20V16Z" fill="currentColor"/>
                  </svg>
                  <span className="detail-episodes-text">EPISODES</span>
                </button>
              )}

              {/* Trailer Button */}
              <button
                className={`detail-action-btn detail-trailer-btn ${
                  focusArea === 'detail-buttons' && focusedButtonIndex === (isSeries ? 3 : 1) ? 'focused' : ''
                }`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 10.5V7C17 6.45 16.55 6 16 6H4C3.45 6 3 6.45 3 7V17C3 17.55 3.45 18 4 18H16C16.55 18 17 17.55 17 17V13.5L21 17.5V6.5L17 10.5Z" fill="currentColor"/>
                </svg>
              </button>

              {/* Add to List Button */}
              <button
                className={`detail-action-btn detail-add-btn ${
                  focusArea === 'detail-buttons' && focusedButtonIndex === (isSeries ? 4 : 2) ? 'focused' : ''
                }`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" fill="currentColor"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* More Like This Section */}
        <div className="detail-morelike" ref={morelikeThisRef}>
          <h2 className="detail-morelike-title">More Like This</h2>
          <div className="detail-morelike-grid">
            {mockMoreLikeData.map((content, index) => (
              <ContentCard
                key={content.id}
                content={content}
                isFocused={focusArea === 'detail-morelike' && focusedCardIndex === index}
                onClick={() => handleMoreLikeClick(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Mock data for "More Like This" section
// In a real app, this would come from an API call
const mockMoreLikeData = [
  {
    id: 1,
    title: 'Arrival',
    programType: 'movie' as const,
    hasFrenchAudio: false,
    ageRating: 13,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/ARRIVALV2016M/ARRIVALV2016M-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 2,
    title: 'Minus One',
    programType: 'series' as const,
    hasFrenchAudio: false,
    ageRating: 16,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/MINUSONELP2024S/MINUSONELP2024S-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 3,
    title: 'Retribution',
    programType: 'movie' as const,
    hasFrenchAudio: false,
    ageRating: 16,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/RETRIBUTIONY2023M/RETRIBUTIONY2023M-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 4,
    title: 'Departure',
    programType: 'series' as const,
    hasFrenchAudio: false,
    ageRating: 13,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/DEPARTURES2019S/DEPARTURES2019S-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 5,
    title: 'Parissh',
    programType: 'series' as const,
    hasFrenchAudio: false,
    ageRating: 16,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/PARRISH2024S/PARRISH2024S-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 6,
    title: 'Señoritas',
    programType: 'series' as const,
    hasFrenchAudio: false,
    ageRating: 16,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/SENORITAS2024S/SENORITAS2024S-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 7,
    title: 'Jugaadistan',
    programType: 'series' as const,
    hasFrenchAudio: false,
    ageRating: 16,
    addonContent: 'original',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/JUGAADISTANLP2022S/JUGAADISTANLP2022S-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
  {
    id: 8,
    title: 'Venom',
    programType: 'movie' as const,
    hasFrenchAudio: false,
    ageRating: 13,
    addonContent: 'starz',
    brandContent: null,
    subscription: ['premium'],
    isLive: false,
    images: {
      poster: 'https://li-img-cdn-lb.lionsgateplay.com/LionsgateIndia/VENOM2018M/VENOM2018M-spa-474x677-PST.jpg',
    },
    assetTypes: [],
    assetTypesPriority: '',
    contentOwnership: [],
    badges: [],
    freeToAir: false,
    tagList: { categories: [] },
  },
];

export default TvDetailScreen;

