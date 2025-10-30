// Home Screen - Main content browsing interface

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ContentService } from '../services/contentService';
import { AuthService } from '../services/authService';
import { useRemoteControl, LGRemoteKey } from '../hooks/useRemoteControl';
import { useHomeData } from '../contexts/HomeDataContext';
import Hero from '../components/Hero';
import ContentRail from '../components/ContentRail';
import Sidebar from '../components/Sidebar';
import '../styles/HomeScreen.css';

type FocusArea = 'sidebar' | 'hero' | 'rails';

const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);
  const railRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { homeData, setHomeData } = useHomeData();
  const [loading, setLoading] = useState(!homeData);
  const [error, setError] = useState<string | null>(null);
  
  // Navigation state
  const [focusArea, setFocusArea] = useState<FocusArea>('rails');
  const [sidebarIndex, setSidebarIndex] = useState(0);
  const [railIndex, setRailIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);

  useEffect(() => {
    // Only load if we don't have data yet
    if (!homeData) {
      loadHomeData();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-scroll to focused rail
  useEffect(() => {
    if (focusArea === 'rails' && railRefs.current[railIndex]) {
      railRefs.current[railIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [railIndex, focusArea]);

  const loadHomeData = async () => {
    try {
      setLoading(true);
      
      // Check if user is authenticated
      if (!AuthService.isAuthenticated()) {
        console.error('Not authenticated, redirecting to activation');
        navigate('/activation', { replace: true });
        return;
      }

      console.log('Loading home layout...');
      
      const [layout] = await Promise.all([
        ContentService.getHomeLayout(),
      ]);
      
      console.log('Home layout loaded:', layout);
      
      // Save to state only (no persistence)
      setHomeData(layout);
      setError(null);
      setLoading(false);
    } catch (err: any) {
      console.error('Failed to load home:', err);
      console.error('Error details:', err.response || err);
      setError(err.message || 'Failed to load content. Please check your connection.');
      setLoading(false);
    }
  };

  // Remote control navigation
  useRemoteControl((keyCode) => {
    if (!homeData) return;

    const maxRails = homeData.modules.length;
    const currentRail = homeData.modules[railIndex];
    const maxCards = currentRail?.titles.length || 0;

    switch (keyCode) {
      case LGRemoteKey.ARROW_LEFT:
        if (focusArea === 'rails') {
          if (cardIndex > 0) {
            setCardIndex(cardIndex - 1);
          } else {
            // Move to sidebar
            setFocusArea('sidebar');
          }
        }
        break;

      case LGRemoteKey.ARROW_RIGHT:
        if (focusArea === 'sidebar') {
          setFocusArea('rails');
        } else if (focusArea === 'rails') {
          if (cardIndex < maxCards - 1) {
            setCardIndex(cardIndex + 1);
          }
        }
        break;

      case LGRemoteKey.ARROW_UP:
        if (focusArea === 'sidebar') {
          if (sidebarIndex > 0) {
            setSidebarIndex(sidebarIndex - 1);
          }
        } else if (focusArea === 'rails') {
          if (railIndex > 0) {
            setRailIndex(railIndex - 1);
            setCardIndex(0); // Reset to first card
          }
        }
        break;

      case LGRemoteKey.ARROW_DOWN:
        if (focusArea === 'sidebar') {
          if (sidebarIndex < 5) { // 6 menu items (0-5)
            setSidebarIndex(sidebarIndex + 1);
          }
        } else if (focusArea === 'rails') {
          if (railIndex < maxRails - 1) {
            setRailIndex(railIndex + 1);
            setCardIndex(0); // Reset to first card
          }
        }
        break;

      case LGRemoteKey.ENTER:
        if (focusArea === 'sidebar') {
          handleSidebarClick(sidebarIndex);
        } else if (focusArea === 'rails') {
          handleContentClick(railIndex, cardIndex);
        }
        break;

      case LGRemoteKey.BACK:
        // Show exit confirmation or go to previous screen
        if (confirm('Exit to activation screen?')) {
          AuthService.logout();
          navigate('/activation', { replace: true });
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
    const content = homeData?.modules[rail]?.titles[card];
    console.log('Content clicked:', content);
    // TODO: Navigate to content details/player
  };

  // Only show loading on initial load, not when navigating back
  if (loading && !homeData) {
    return (
      <div className="home-screen loading">
        <div className="loading-spinner"></div>
        <p>Loading content...</p>
      </div>
    );
  }

  if (error && !homeData) {
    return (
      <div className="home-screen error">
        <p className="error-message">{error || 'Failed to load content'}</p>
        <p className="error-hint">Please check:</p>
        <ul className="error-list">
          <li>You are logged in (PIN or OTP)</li>
          <li>Internet connection is working</li>
          <li>API server is accessible</li>
        </ul>
        <button className="error-retry" onClick={loadHomeData}>Retry</button>
        <button className="error-logout" onClick={() => {
          AuthService.logout();
          navigate('/activation');
        }}>
          Logout
        </button>
      </div>
    );
  }

  // Safety check - should not happen due to loading/error checks above
  if (!homeData) {
    return (
      <div className="home-screen loading">
        <div className="loading-spinner"></div>
        <p>Loading content...</p>
      </div>
    );
  }

  // Get hero items from first module
  const heroModule = homeData.modules.find(m => m.seq === 0);
  const heroItems = heroModule?.titles || [];

  return (
    <div className="home-screen">
      {/* Logo */}
      <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="home-logo" />

      {/* Sidebar */}
      <Sidebar
        focusedIndex={sidebarIndex}
        activeIndex={1}
        onNavigate={setSidebarIndex}
        isExpanded={focusArea === 'sidebar'}
      />

      {/* Main Content Area */}
      <div className="home-content" ref={contentRef}>
        {/* Hero Carousel */}
        {heroItems.length > 0 && (
          <Hero items={heroItems} autoRotate={true} rotationInterval={5000} />
        )}

        {/* Content Rails */}
        <div className="home-rails">
          {homeData.modules
            .filter(m => m.seq > 0) // Skip hero (seq 0)
            .map((module, index) => (
              <div
                key={module.id}
                ref={(el) => { railRefs.current[index] = el; }}
              >
                <ContentRail
                  module={module}
                  focusedCardIndex={cardIndex}
                  isFocused={focusArea === 'rails' && railIndex === index}
                  onCardClick={(cardIdx) => setCardIndex(cardIdx)}
                />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;

