// Series Page - TV Shows browsing interface (same structure as Home)

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import { useGetSeriesLayoutQuery } from '../store/api/contentApi';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setFocusArea,
  setSidebarIndex,
  setHeroIndex,
  setHeroButtonIndex,
  setRailIndex,
  setCardIndex,
  setPreviousFocusArea,
} from '../store/slices/navigationSlice';
import { usePageTracking, useContentTracking } from '../hooks/useAnalytics';
import Hero from '../components/Hero';
import ContentRail from '../components/ContentRail';
import Sidebar from '../components/Sidebar';
import '../styles/HomeScreen.css';

const SeriesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const contentRef = useRef<HTMLDivElement>(null);
  const railRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // RTK Query - Automatically fetches and caches series data
  const { data: seriesData, isLoading, isError, refetch } = useGetSeriesLayoutQuery();
  
  // Navigation state from Redux (shared across pages)
  const {
    focusArea,
    sidebarIndex,
    heroIndex,
    heroButtonIndex,
    railIndex,
    cardIndex,
    previousFocusArea,
  } = useAppSelector((state) => state.navigation);
  
  // Analytics hooks
  usePageTracking('Series Screen');
  const { trackContentClick: _trackContentClick } = useContentTracking();
  // TODO: Implement content click tracking in handleContentClick

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      navigate('/activation', { replace: true });
    }
    
    // Reset navigation to default state when entering series
    dispatch(setFocusArea('hero'));
    dispatch(setSidebarIndex(3)); // Series icon
    
    setTimeout(() => {
      containerRef.current?.focus();
    }, 100);
  }, [navigate, dispatch]);

  // Auto-scroll to focused rail
  useEffect(() => {
    if (focusArea === 'rails' && railRefs.current[railIndex]) {
      railRefs.current[railIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [railIndex, focusArea]);

  // Auto-scroll to top when hero or hero-buttons are focused
  useEffect(() => {
    if (focusArea === 'hero' || focusArea === 'hero-buttons') {
      if (contentRef.current) {
        contentRef.current.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }
    }
  }, [focusArea]);


  // Remote control navigation (same as HomeScreen)
  useRemoteControl((keyCode) => {
    if (!seriesData) return;

    const heroModule = seriesData.modules.find(m => m.peg$pEGModuleUrlType === "Hero");
    const heroItems = heroModule?.titles || [];
    const railModules = seriesData.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero");
    const maxRails = railModules.length;
    const currentRail = railModules[railIndex];
    const maxCards = currentRail?.titles.length || 0;

    switch (keyCode) {
      case RemoteKey.ARROW_LEFT:
        if (focusArea === 'hero-buttons') {
          if (heroButtonIndex > 0) {
            dispatch(setHeroButtonIndex(heroButtonIndex - 1));
          } else {
            dispatch(setPreviousFocusArea('hero-buttons'));
            dispatch(setFocusArea('sidebar'));
            dispatch(setSidebarIndex(3)); // Series icon
          }
        } else if (focusArea === 'hero') {
          if (heroIndex > 0) {
            dispatch(setHeroIndex(heroIndex - 1));
          } else {
            dispatch(setPreviousFocusArea('hero'));
            dispatch(setFocusArea('sidebar'));
            dispatch(setSidebarIndex(3));
          }
        } else if (focusArea === 'rails') {
          if (cardIndex > 0) {
            dispatch(setCardIndex(cardIndex - 1));
          } else {
            dispatch(setPreviousFocusArea('rails'));
            dispatch(setFocusArea('sidebar'));
            dispatch(setSidebarIndex(3));
          }
        }
        break;

      case RemoteKey.ARROW_RIGHT:
        if (focusArea === 'sidebar') {
          dispatch(setFocusArea(previousFocusArea));
          if (previousFocusArea === 'hero-buttons') {
            dispatch(setHeroButtonIndex(0));
          }
        } else if (focusArea === 'hero-buttons') {
          if (heroButtonIndex < 2) {
            dispatch(setHeroButtonIndex(heroButtonIndex + 1));
          }
        } else if (focusArea === 'hero') {
          if (heroIndex < heroItems.length - 1) {
            dispatch(setHeroIndex(heroIndex + 1));
          }
        } else if (focusArea === 'rails') {
          if (cardIndex < maxCards - 1) {
            dispatch(setCardIndex(cardIndex + 1));
          }
        }
        break;

      case RemoteKey.ARROW_UP:
        if (focusArea === 'sidebar') {
          if (sidebarIndex > 0) {
            dispatch(setSidebarIndex(sidebarIndex - 1));
          }
        } else if (focusArea === 'hero') {
          dispatch(setFocusArea('hero-buttons'));
          setHeroButtonIndex(0);
        } else if (focusArea === 'hero-buttons') {
          // Stay on hero buttons
        } else if (focusArea === 'rails') {
          if (railIndex > 0) {
            dispatch(setRailIndex(railIndex - 1));
            dispatch(setCardIndex(0));
          } else {
            dispatch(setFocusArea('hero'));
          }
        }
        break;

      case RemoteKey.ARROW_DOWN:
        if (focusArea === 'sidebar') {
          if (sidebarIndex < 5) {
            dispatch(setSidebarIndex(sidebarIndex + 1));
          }
        } else if (focusArea === 'hero-buttons') {
          dispatch(setFocusArea('hero'));
        } else if (focusArea === 'hero') {
          dispatch(setFocusArea('rails'));
          setRailIndex(0);
          dispatch(setCardIndex(0));
        } else if (focusArea === 'rails') {
          if (railIndex < maxRails - 1) {
            dispatch(setRailIndex(railIndex + 1));
            dispatch(setCardIndex(0));
          }
        }
        break;

      case RemoteKey.ENTER:
        if (focusArea === 'sidebar') {
          handleSidebarClick(sidebarIndex);
        } else if (focusArea === 'hero-buttons') {
          const selectedHero = heroItems[heroIndex];
          if (selectedHero) {
            if (heroButtonIndex === 0) {
              // Play button
              navigate('/player', { 
                state: { 
                  titleId: selectedHero.id.toString(), 
                  title: selectedHero.title,
                  isTrailer: false
                } 
              });
            } else if (heroButtonIndex === 1) {
              // Trailer button
              navigate('/player', { 
                state: { 
                  titleId: selectedHero.id.toString(), 
                  title: selectedHero.title,
                  isTrailer: true
                } 
              });
            } else if (heroButtonIndex === 2) {
              // Info button
              navigate('/detail', { 
                state: { 
                  titleId: selectedHero.id.toString()
                } 
              });
            }
          }
        } else if (focusArea === 'hero') {
          // When ENTER is pressed on hero indicators, move to hero buttons
          dispatch(setFocusArea('hero-buttons'));
          dispatch(setHeroButtonIndex(0)); // Focus on Play button
        } else if (focusArea === 'rails') {
          handleContentClick(railIndex, cardIndex);
        }
        break;

      case RemoteKey.BACK:
        navigate('/home');
        break;
    }
  });

  const handleSidebarClick = (index: number) => {
    const routes = [
      '/search', '/home', '/movies', '/series', '/mylist', '/settings',
    ];
    if (routes[index]) {
      navigate(routes[index]);
    }
  };

  const handleContentClick = (rail: number, card: number) => {
    const railModules = seriesData?.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero") || [];
    const content = railModules[rail]?.titles[card];
    console.log('Series content clicked:', content);
    if (content) {
      navigate('/detail', { 
        state: { 
          titleId: content.id.toString()
        } 
      });
    }
  };

  const heroModule = seriesData?.modules.find(m => m.peg$pEGModuleUrlType === "Hero");
  const heroItems = heroModule?.titles || [];
  const railModules = seriesData?.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero") || [];

  return (
    <div className="home-screen" ref={containerRef} tabIndex={0}>
      <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="home-logo" />

      <Sidebar
        focusedIndex={sidebarIndex}
        activeIndex={3}
        onNavigate={(index) => dispatch(setSidebarIndex(index))}
        isExpanded={focusArea === 'sidebar'}
      />

      <div className="home-content" ref={contentRef}>
        {isLoading ? (
          <div className="home-screen loading">
            <div className="loading-spinner"></div>
            <p>Loading series...</p>
          </div>
        ) : isError ? (
          <div className="home-screen error">
            <p className="error-message">Failed to load series</p>
            <button className="error-retry" onClick={() => refetch()}>Retry</button>
          </div>
        ) : (
          <>
            {heroItems.length > 0 && (
              <Hero 
                items={heroItems} 
                autoRotate={true} 
                rotationInterval={7000}
                focusedIndex={heroIndex}
                isFocused={focusArea === 'hero'}
                focusedButtonIndex={heroButtonIndex}
                isButtonFocused={focusArea === 'hero-buttons'}
                onIndexChange={(index) => dispatch(setHeroIndex(index))}
                onItemClick={(item) => {
                  console.log('Hero series clicked:', item);
                }}
              />
            )}

            <div className="home-rails">
              {railModules.map((module, index) => (
                <div
                  key={module.id}
                  ref={(el) => { railRefs.current[index] = el; }}
                >
                  <ContentRail
                    module={module}
                    focusedCardIndex={cardIndex}
                    isFocused={focusArea === 'rails' && railIndex === index}
                    onCardClick={(cardIdx) => dispatch(setCardIndex(cardIdx))}
                  />
                </div>
              ))}
        </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SeriesPage;
