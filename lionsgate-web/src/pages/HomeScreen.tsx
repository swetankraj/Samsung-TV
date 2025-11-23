// Home Screen - Main content browsing interface

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';
import { useGetHomeLayoutQuery } from '../store/api/contentApi';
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

const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const contentRef = useRef<HTMLDivElement>(null);
  const railRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // RTK Query - Automatically fetches and caches data
  const { data: homeData, isLoading, isError, refetch } = useGetHomeLayoutQuery();
  
  // Navigation state from Redux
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
  usePageTracking('Home Screen');
  const { trackContentClick } = useContentTracking();

  useEffect(() => {
    // Reset navigation to default state when entering home
    dispatch(setFocusArea('hero-buttons'));
    dispatch(setHeroButtonIndex(0)); // Focus on Play button
    dispatch(setHeroIndex(0)); // Start at first slide
    dispatch(setSidebarIndex(1)); // Home icon
    
    // Auto-focus container for remote control
    setTimeout(() => {
      containerRef.current?.focus();
    }, 100);
  }, [dispatch]);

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

  // Check authentication on mount
  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      console.error('Not authenticated, redirecting to activation');
      navigate('/activation', { replace: true });
    }
  }, [navigate]);

  // Remote control navigation
  useRemoteControl((keyCode) => {
    if (!homeData) return;

    // Get hero and rail modules
    const heroModule = homeData.modules.find(m => m.peg$pEGModuleUrlType === "Hero");
    const heroItems = heroModule?.titles || [];
    const railModules = homeData.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero");
    const maxRails = railModules.length;
    const currentRail = railModules[railIndex];
    const maxCards = currentRail?.titles.length || 0;

    switch (keyCode) {
      case RemoteKey.ARROW_LEFT:
        if (focusArea === 'hero-buttons') {
          if (heroButtonIndex > 0) {
            dispatch(setHeroButtonIndex(heroButtonIndex - 1));
          } else {
            // When on Play button (first button), pressing LEFT goes to sidebar
            dispatch(setPreviousFocusArea('hero-buttons'));
            dispatch(setFocusArea('sidebar'));
            dispatch(setSidebarIndex(1)); // Set to Home icon
          }
        } else if (focusArea === 'hero') {
          // Navigate to previous slide (cycle)
          const newIndex = heroIndex <= 0 ? heroItems.length - 1 : heroIndex - 1;
          dispatch(setHeroIndex(newIndex));
        } else if (focusArea === 'rails') {
          if (cardIndex > 0) {
            dispatch(setCardIndex(cardIndex - 1));
          } else {
            // Move to sidebar and remember we came from rails
            dispatch(setPreviousFocusArea('rails'));
            dispatch(setFocusArea('sidebar'));
            dispatch(setSidebarIndex(1)); // Set to Home icon
          }
        }
        break;

      case RemoteKey.ARROW_RIGHT:
        if (focusArea === 'sidebar') {
          // Return to where we came from
          dispatch(setFocusArea(previousFocusArea));
          
          // Set appropriate index based on where we're going
          if (previousFocusArea === 'hero-buttons') {
            dispatch(setHeroButtonIndex(0)); // Focus on Play button
          } else if (previousFocusArea === 'hero') {
            // Keep current heroIndex
          } else if (previousFocusArea === 'rails') {
            // Keep current railIndex and cardIndex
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
          // Move from hero indicators to hero buttons
          dispatch(setFocusArea('hero-buttons'));
          dispatch(setHeroButtonIndex(0)); // Always focus on Play button when going up
        } else if (focusArea === 'hero-buttons') {
          // Already at top, stay on hero buttons
        } else if (focusArea === 'rails') {
          if (railIndex > 0) {
            dispatch(setRailIndex(railIndex - 1));
            dispatch(setCardIndex(0));
          } else {
            // Move back to hero buttons
            dispatch(setFocusArea('hero-buttons'));
            dispatch(setHeroButtonIndex(0));
          }
        }
        break;

      case RemoteKey.ARROW_DOWN:
        if (focusArea === 'sidebar') {
          if (sidebarIndex < 5) { // 6 menu items (0-5)
            dispatch(setSidebarIndex(sidebarIndex + 1));
          }
        } else if (focusArea === 'hero-buttons') {
          // Move from hero buttons to hero indicators
          dispatch(setFocusArea('hero'));
          dispatch(setHeroIndex(heroIndex)); // Keep current slide
        } else if (focusArea === 'hero') {
          // Move from hero indicators to first rail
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
          // Handle hero button actions
          const selectedHero = heroItems[heroIndex];
          if (selectedHero) {
            if (heroButtonIndex === 0) {
              // Play button - navigate to video player
              console.log('Playing hero item:', selectedHero);
              navigate('/player', { 
                state: { 
                  titleId: selectedHero.id.toString(), 
                  title: selectedHero.title,
                  isTrailer: false
                } 
              });
            } else if (heroButtonIndex === 1) {
              // Trailer button - navigate to video player with trailer
              console.log('Playing trailer for:', selectedHero);
              navigate('/player', { 
                state: { 
                  titleId: selectedHero.id.toString(), 
                  title: selectedHero.title,
                  isTrailer: true
                } 
              });
            } else if (heroButtonIndex === 2) {
              // Info button - show details
              console.log('Showing info for:', selectedHero);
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
        // Handle App Exit on Tizen
        // @ts-ignore
        if (typeof tizen !== 'undefined') {
          try {
            // @ts-ignore
            tizen.application.getCurrentApplication().exit();
          } catch (error) {
            console.error('Error exiting Tizen app:', error);
          }
        } else {
          // Fallback for browser testing
          if (confirm('Exit application?')) {
            AuthService.logout();
            navigate('/activation', { replace: true });
          }
        }
        break;
    }
  });

  const handleSidebarClick = (index: number) => {
    console.log('Sidebar clicked:', index);
    
    const routes = [
      '/search',    // 0 - Search
      '/home',      // 1 - Home
      '/movies',    // 2 - Movies
      '/series',    // 3 - Series
      '/mylist',    // 4 - My List
      '/settings',  // 5 - Settings
    ];

    if (routes[index]) {
      navigate(routes[index]);
    }
  };

  const handleContentClick = (rail: number, card: number) => {
    const railModules = homeData?.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero") || [];
    const content = railModules[rail]?.titles[card];
    const railModule = railModules[rail];
    
    console.log('Content clicked:', content);
    if (content) {
      // Track content click
      trackContentClick({
        contentId: content.id.toString(),
        contentTitle: content.title,
        contentType: content.programType === 'movie' ? 'movie' : 'series',
        genre: content.tagList?.categories || [],
        railName: railModule?.title || 'Unknown Rail',
        railPosition: rail,
        itemPosition: card,
        source: 'home_rail',
      });
      
      navigate('/detail', { 
        state: { 
          titleId: content.id.toString()
        } 
      });
    }
  };

  // Get hero items from Hero module (identified by peg$pEGModuleUrlType)
  const heroModule = homeData?.modules.find(m => m.peg$pEGModuleUrlType === "Hero");
  const heroItems = heroModule?.titles || [];
  
  // Get rail modules (everything except the Hero module) and merge with layout titles
  const railModules = (homeData?.modules.filter(m => m.peg$pEGModuleUrlType !== "Hero") || []).map(module => {
    // Find matching layout module to get title
    const layoutModule = homeData?.layout.modules.find(lm => lm.id === module.id);
    return {
      ...module,
      title: layoutModule?.title || module.title,
      friendlyTitle: layoutModule?.friendlyTitle || module.friendlyTitle,
    };
  });

  return (
    <div className="home-screen" ref={containerRef} tabIndex={0}>
      {/* Logo - positioned over hero */}
      <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="home-logo" />

      {/* Sidebar - positioned over hero */}
      <Sidebar
        focusedIndex={sidebarIndex}
        activeIndex={1}
        onNavigate={(index) => dispatch(setSidebarIndex(index))}
        isExpanded={focusArea === 'sidebar'}
      />

      {/* Main Content Area */}
      <div className="home-content" ref={contentRef}>
        {isLoading ? (
          <div className="home-screen loading">
            <div className="loading-spinner"></div>
            <p>Loading content...</p>
          </div>
        ) : isError ? (
          <div className="home-screen error">
            <p className="error-message">Failed to load content</p>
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
            {/* Big Hero Carousel */}
            {heroItems.length > 0 && (
              <Hero 
                items={heroItems} 
                autoRotate={true} 
                rotationInterval={3000}
                focusedIndex={heroIndex}
                isFocused={focusArea === 'hero'}
                focusedButtonIndex={heroButtonIndex}
                isButtonFocused={focusArea === 'hero-buttons'}
                onIndexChange={(index) => dispatch(setHeroIndex(index))}
                onItemClick={(item) => {
                  console.log('Hero item clicked:', item);
                  // TODO: Navigate to content details/player
                }}
              />
            )}

            {/* Content Rails */}
            <div className="home-rails">
              {railModules
                .map((module, index) => (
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

export default HomeScreen;

