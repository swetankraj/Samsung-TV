// Analytics Provider Interface
// Defines the contract that all analytics providers must implement

import type {
  UserProfile,
  EventProperties,
  AppLaunchedProperties,
  LoginProperties,
  ContentViewedProperties,
  VideoPlayProperties,
  VideoProgressProperties,
  SearchProperties,
} from '../../types/analytics';

/**
 * Base interface that all analytics providers must implement
 */
export interface IAnalyticsProvider {
  readonly name: string;
  
  // Lifecycle
  initialize(): Promise<void>;
  isInitialized(): boolean;
  
  // User Management
  onUserLogin(userProfile: UserProfile): void;
  onUserLogout(): void;
  updateUserProfile(properties: Partial<UserProfile>): void;
  
  // Event Tracking
  trackEvent(eventName: string, properties?: EventProperties): void;
  trackScreenView(screenName: string, properties?: Record<string, any>): void;
  
  // Specialized Tracking
  trackAppLaunched(properties?: AppLaunchedProperties): void;
  trackLogin(properties: LoginProperties): void;
  trackContentView(properties: ContentViewedProperties): void;
  trackVideoPlay(properties: VideoPlayProperties): void;
  trackVideoProgress(properties: VideoProgressProperties): void;
  trackSearch(properties: SearchProperties): void;
}

/**
 * Configuration for analytics providers
 */
export interface AnalyticsConfig {
  providers: {
    clevertap?: {
      enabled: boolean;
      accountId: string;
      passcode: string;
      region: string;
    };
    firebase?: {
      enabled: boolean;
      apiKey: string;
      projectId: string;
      appId: string;
    };
    // Add more providers as needed
  };
  enableLogging?: boolean;
}

