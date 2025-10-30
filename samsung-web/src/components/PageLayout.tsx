// Page Layout with Sidebar - Wrapper for all main pages

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useRemoteControl, LGRemoteKey } from '../hooks/useRemoteControl';

interface PageLayoutProps {
  children: React.ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarFocused, setSidebarFocused] = useState(false);
  const [sidebarIndex, setSidebarIndex] = useState(0);

  // Determine active sidebar index based on current route
  const getActiveIndex = (): number => {
    const routeMap: Record<string, number> = {
      '/search': 0,
      '/home': 1,
      '/movies': 2,
      '/series': 3,
      '/mylist': 4,
      '/settings': 5,
    };
    return routeMap[location.pathname] || 1; // Default to Home
  };

  useRemoteControl((keyCode) => {
    if (sidebarFocused) {
      const routes = ['/search', '/home', '/movies', '/series', '/mylist', '/settings'];
      
      switch (keyCode) {
        case LGRemoteKey.ARROW_UP:
          if (sidebarIndex > 0) {
            setSidebarIndex(sidebarIndex - 1);
          }
          break;
        case LGRemoteKey.ARROW_DOWN:
          if (sidebarIndex < 5) {
            setSidebarIndex(sidebarIndex + 1);
          }
          break;
        case LGRemoteKey.ARROW_RIGHT:
          setSidebarFocused(false);
          break;
        case LGRemoteKey.ENTER:
          if (routes[sidebarIndex]) {
            navigate(routes[sidebarIndex]);
          }
          break;
      }
    } else {
      if (keyCode === LGRemoteKey.ARROW_LEFT) {
        setSidebarFocused(true);
        setSidebarIndex(getActiveIndex());
      }
    }
  });

  return (
    <div className="page-layout">
      <img src={'/lionsgate_play.svg'} alt="Lionsgate Play" className="home-logo" />
      
      <Sidebar
        focusedIndex={sidebarFocused ? sidebarIndex : getActiveIndex()}
        activeIndex={getActiveIndex()}
        onNavigate={(index) => {
          setSidebarIndex(index);
          const routes = ['/search', '/home', '/movies', '/series', '/mylist', '/settings'];
          navigate(routes[index]);
        }}
        isExpanded={sidebarFocused}
      />
      
      <div className="page-layout-content">
        {children}
      </div>
    </div>
  );
};

export default PageLayout;

