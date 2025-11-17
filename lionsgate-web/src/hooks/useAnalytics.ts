// React Hooks for Analytics
// Easy-to-use hooks for tracking events throughout the application

import { useEffect, useRef, useCallback } from 'react';
import { analyticsService } from '../services/analyticsService';
import { useLocation } from 'react-router-dom';
import type {
  UserProfile,
  EventProperties,
  ContentViewedProperties,
  VideoPlayProperties,
  SearchProperties,
} from '../types/analytics';

/**
 * Main analytics hook
 * Provides methods to track events
 */
export const useAnalytics = () => {
  const trackEvent = useCallback((eventName: string, properties?: EventProperties) => {
    analyticsService.trackEvent(eventName, properties);
  }, []);

  const trackScreenView = useCallback((screenName: string, properties?: Record<string, any>) => {
    analyticsService.trackScreenView(screenName, properties);
  }, []);

  const trackContentView = useCallback((properties: ContentViewedProperties) => {
    analyticsService.trackContentView(properties);
  }, []);

  const trackVideoPlay = useCallback((properties: VideoPlayProperties) => {
    analyticsService.trackVideoPlay(properties);
  }, []);

  const trackSearch = useCallback((properties: SearchProperties) => {
    analyticsService.trackSearch(properties);
  }, []);

  const setUserProfile = useCallback((userProfile: UserProfile) => {
    analyticsService.onUserLogin(userProfile);
  }, []);

  const updateUserProfile = useCallback((properties: Partial<UserProfile>) => {
    analyticsService.updateUserProfile(properties);
  }, []);

  const logout = useCallback(() => {
    analyticsService.onUserLogout();
  }, []);

  return {
    trackEvent,
    trackScreenView,
    trackContentView,
    trackVideoPlay,
    trackSearch,
    setUserProfile,
    updateUserProfile,
    logout,
    isInitialized: analyticsService.isInitialized(),
  };
};

/**
 * Automatic page tracking hook
 * Automatically tracks screen views when route changes
 */
export const usePageTracking = (screenName?: string, additionalProperties?: Record<string, any>) => {
  const location = useLocation();
  const previousPathRef = useRef<string>('');
  const mountTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    const currentPath = location.pathname;
    const previousPath = previousPathRef.current;
    const timeOnPreviousScreen = previousPath
      ? Math.floor((Date.now() - mountTimeRef.current) / 1000)
      : undefined;

    // Determine screen name
    const currentScreenName = screenName || getScreenNameFromPath(currentPath);

    // Track screen view
    analyticsService.trackScreenView(currentScreenName, {
      path: currentPath,
      previousScreen: previousPath || undefined,
      timeOnPreviousScreen,
      ...additionalProperties,
    });

    // Update refs
    previousPathRef.current = currentPath;
    mountTimeRef.current = Date.now();
  }, [location.pathname, screenName, additionalProperties]);
};

/**
 * Content interaction tracking hook
 * Tracks when content cards are clicked or viewed
 */
export const useContentTracking = () => {
  const trackContentClick = useCallback((properties: ContentViewedProperties & {
    railName?: string;
    railPosition?: number;
    itemPosition?: number;
  }) => {
    analyticsService.trackEvent('Content Clicked', properties);
  }, []);

  const trackContentView = useCallback((properties: ContentViewedProperties) => {
    analyticsService.trackContentView(properties);
  }, []);

  const trackAddToList = useCallback((contentId: string, contentTitle: string) => {
    analyticsService.trackEvent('Added to My List', {
      contentId,
      contentTitle,
    });
  }, []);

  const trackRemoveFromList = useCallback((contentId: string, contentTitle: string) => {
    analyticsService.trackEvent('Removed from My List', {
      contentId,
      contentTitle,
    });
  }, []);

  return {
    trackContentClick,
    trackContentView,
    trackAddToList,
    trackRemoveFromList,
  };
};

/**
 * Video player tracking hook
 * Comprehensive video playback tracking
 */
export const useVideoTracking = () => {
  const lastProgressUpdateRef = useRef<number>(0);
  const PROGRESS_UPDATE_INTERVAL = 30000; // 30 seconds

  const trackVideoStart = useCallback((properties: VideoPlayProperties) => {
    analyticsService.trackEvent('Video Started', properties);
  }, []);

  const trackVideoPlay = useCallback((properties: VideoPlayProperties) => {
    analyticsService.trackVideoPlay(properties);
  }, []);

  const trackVideoPause = useCallback((properties: VideoPlayProperties & { currentTime: number }) => {
    analyticsService.trackEvent('Video Paused', properties);
  }, []);

  const trackVideoComplete = useCallback((properties: VideoPlayProperties) => {
    analyticsService.trackEvent('Video Completed', properties);
  }, []);

  const trackVideoProgress = useCallback((
    currentTime: number,
    duration: number,
    properties: VideoPlayProperties
  ) => {
    // Only track every 30 seconds to avoid too many events
    const now = Date.now();
    if (now - lastProgressUpdateRef.current < PROGRESS_UPDATE_INTERVAL) {
      return;
    }

    lastProgressUpdateRef.current = now;

    const percentageCompleted = Math.floor((currentTime / duration) * 100);

    analyticsService.trackVideoProgress({
      ...properties,
      currentTime,
      duration,
      percentageCompleted,
    });
  }, []);

  return {
    trackVideoStart,
    trackVideoPlay,
    trackVideoPause,
    trackVideoComplete,
    trackVideoProgress,
  };
};

/**
 * Search tracking hook
 */
export const useSearchTracking = () => {
  const trackSearch = useCallback((searchQuery: string, resultsCount?: number) => {
    analyticsService.trackSearch({
      searchQuery,
      resultsCount,
    });
  }, []);

  const trackSearchResultClick = useCallback((
    searchQuery: string,
    selectedResult: string,
    resultPosition: number
  ) => {
    analyticsService.trackEvent('Search Result Clicked', {
      searchQuery,
      selectedResult,
      resultPosition,
    });
  }, []);

  return {
    trackSearch,
    trackSearchResultClick,
  };
};

/**
 * Navigation tracking hook (for sidebar, etc.)
 */
export const useNavigationTracking = () => {
  const trackSidebarNavigation = useCallback((menuItem: string, destination: string) => {
    analyticsService.trackEvent('Sidebar Navigated', {
      menuItem,
      destination,
    });
  }, []);

  const trackRemoteKeyPress = useCallback((key: string, context?: string) => {
    // Only track important keys to avoid spam
    const importantKeys = ['OK', 'BACK', 'HOME', 'MENU', 'PLAY', 'PAUSE'];
    if (importantKeys.includes(key)) {
      analyticsService.trackEvent('Remote Key Pressed', {
        key,
        context,
      });
    }
  }, []);

  return {
    trackSidebarNavigation,
    trackRemoteKeyPress,
  };
};

// --- Helper Functions ---

/**
 * Map pathname to screen name
 */
function getScreenNameFromPath(pathname: string): string {
  const pathMap: Record<string, string> = {
    '/': 'Splash Screen',
    '/activation': 'Activation Screen',
    '/login/password': 'Login Password Screen',
    '/login/phone': 'Login Phone Screen',
    '/login/otp': 'Login OTP Screen',
    '/home': 'Home Screen',
    '/detail': 'Detail Screen',
    '/player': 'Video Player',
    '/search': 'Search Screen',
    '/movies': 'Movies Screen',
    '/series': 'Series Screen',
    '/mylist': 'My List Screen',
    '/settings': 'Settings Screen',
  };

  return pathMap[pathname] || pathname;
}

