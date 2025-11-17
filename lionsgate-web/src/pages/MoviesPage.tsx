// Movies Page - Movies browsing interface (same structure as Home)

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import { useGetMoviesLayoutQuery } from '../store/api/contentApi';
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

const MoviesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const contentRef = useRef<HTMLDivElement>(null);
  const railRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // RTK Query - Automatically fetches and caches movies data
  const { data: moviesData, isLoading, isError, refetch } = useGetMoviesLayoutQuery();
  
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
  usePageTracking('Movies Screen');
  const { trackContentClick: _trackContentClick } = useContentTracking();
  // TODO: Implement content click tracking in handleContentClick

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      navigate('/activation', { replace: true });
    }
    
    // Reset navigation to default state when entering movies
    dispatch(setFocusArea('hero-buttons'));
    dispatch(setHeroButtonIndex(0)); // Focus on Play button
    dispatch(setHeroIndex(0)); // Start at first slide
    dispatch(setSidebarIndex(2)); // Movies icon
    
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
    if (!moviesData) return;

    const heroModule = moviesData.modules.find(m => m.peg$pEGModuleUrlType === "Hero");
    const heroItems = heroModule?.titles || [];
    const railModules = moviesData.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero");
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
            dispatch(setSidebarIndex(2)); // Movies icon
          }
        } else if (focusArea === 'hero') {
          // Navigate to previous slide (cycle)
          const newIndex = heroIndex <= 0 ? heroItems.length - 1 : heroIndex - 1;
          dispatch(setHeroIndex(newIndex));
        } else if (focusArea === 'rails') {
          if (cardIndex > 0) {
            dispatch(setCardIndex(cardIndex - 1));
          } else {
            dispatch(setPreviousFocusArea('rails'));
            dispatch(setFocusArea('sidebar'));
            dispatch(setSidebarIndex(2));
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
          if (heroButtonIndex < 2) { // 3 buttons: 0=Play, 1=Trailer, 2=Info
            dispatch(setHeroButtonIndex(heroButtonIndex + 1));
          } else {
            // Move to hero indicators
            dispatch(setFocusArea('hero'));
            dispatch(setHeroIndex(heroIndex)); // Keep current slide
          }
        } else if (focusArea === 'hero') {
          // Navigate to next slide (cycle)
          const newIndex = (heroIndex + 1) % heroItems.length;
          dispatch(setHeroIndex(newIndex));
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
          dispatch(setHeroButtonIndex(0));
        } else if (focusArea === 'hero-buttons') {
          // Stay on hero buttons
        } else if (focusArea === 'rails') {
          if (railIndex > 0) {
            dispatch(setRailIndex(railIndex - 1));
            dispatch(setCardIndex(0));
          } else {
            dispatch(setFocusArea('hero-buttons'));
            dispatch(setHeroButtonIndex(0));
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
          dispatch(setHeroIndex(heroIndex));
        } else if (focusArea === 'hero') {
          dispatch(setFocusArea('rails'));
          dispatch(setRailIndex(0));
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
    const railModules = moviesData?.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero") || [];
    const content = railModules[rail]?.titles[card];
    console.log('Movie content clicked:', content);
    if (content) {
      navigate('/detail', { 
        state: { 
          titleId: content.id.toString()
        } 
      });
    }
  };

  const heroModule = moviesData?.modules.find(m => m.peg$pEGModuleUrlType === "Hero");
  const heroItems = heroModule?.titles || [];
  
  // Get rail modules and merge with layout titles
  const railModules = (moviesData?.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero") || []).map(module => {
    const layoutModule = moviesData?.layout.modules.find(lm => lm.id === module.id);
    return {
      ...module,
      title: layoutModule?.title || module.title,
      friendlyTitle: layoutModule?.friendlyTitle || module.friendlyTitle,
    };
  });

  return (
    <div className="home-screen" ref={containerRef} tabIndex={0}>
      <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="home-logo" />

      <Sidebar
        focusedIndex={sidebarIndex}
        activeIndex={2}
        onNavigate={(index) => dispatch(setSidebarIndex(index))}
        isExpanded={focusArea === 'sidebar'}
      />

      <div className="home-content" ref={contentRef}>
        {isLoading ? (
          <div className="home-screen loading">
            <div className="loading-spinner"></div>
            <p>Loading movies...</p>
          </div>
        ) : isError ? (
          <div className="home-screen error">
            <p className="error-message">Failed to load movies</p>
            <p className="error-hint">Please check:</p>
            <ul className="error-list">
              <li>You are logged in (PIN or OTP)</li>
              <li>Internet connection is working</li>
              <li>API server is accessible</li>
            </ul>
            <button className="error-retry" onClick={() => refetch()}>Retry</button>
            <button className="error-logout" onClick={() => {
              AuthService.logout();
              navigate('/activation');
            }}>
              Logout
            </button>
          </div>
        ) : (
          <>
            {heroItems.length > 0 && (
              <Hero 
                items={heroItems} 
                autoRotate={true} 
                rotationInterval={5000}
                focusedIndex={heroIndex}
                isFocused={focusArea === 'hero'}
                focusedButtonIndex={heroButtonIndex}
                isButtonFocused={focusArea === 'hero-buttons'}
                onIndexChange={(index) => dispatch(setHeroIndex(index))}
                onItemClick={(item) => {
                  console.log('Hero movie clicked:', item);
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

export default MoviesPage;
