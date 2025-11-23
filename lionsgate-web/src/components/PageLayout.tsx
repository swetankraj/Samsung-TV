// Page Layout with Sidebar - Wrapper for all main pages

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';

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
        case RemoteKey.ARROW_UP:
          if (sidebarIndex > 0) {
            setSidebarIndex(sidebarIndex - 1);
          }
          break;
        case RemoteKey.ARROW_DOWN:
          if (sidebarIndex < 5) {
            setSidebarIndex(sidebarIndex + 1);
          }
          break;
        case RemoteKey.ARROW_RIGHT:
          setSidebarFocused(false);
          break;
        case RemoteKey.ENTER:
          if (routes[sidebarIndex]) {
            navigate(routes[sidebarIndex]);
            setSidebarFocused(false);
          }
          break;
      }
    } else {
      if (keyCode === RemoteKey.ARROW_LEFT) {
        setSidebarFocused(true);
        setSidebarIndex(getActiveIndex());
        return true;
      }
      return false;
    }
  }, [sidebarFocused, sidebarIndex, location.pathname], sidebarFocused); // Use capture phase when sidebar is focused to intercept all keys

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
          setSidebarFocused(false);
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

