// Analytics Type Definitions
// Type-safe event tracking for CleverTap

// User Properties
export interface UserProfile {
  identity: string; // User ID or Global User ID
  email?: string;
  phone?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  
  // Custom properties
  accountStatus?: string;
  subscriptionType?: string;
  profileType?: string;
  customerType?: string;
  locale?: string;
  country?: string;
  vipStatus?: string;
  parentalControl?: string;
  
  // Timestamps
  registeredAt?: Date | string;
  lastLoginAt?: Date | string;
}

// Standard Event Names (CleverTap naming convention)
export const AnalyticsEvent = {
  // App Lifecycle
  APP_LAUNCHED: 'App Launched',
  SESSION_START: 'Session Started',
  
  // Authentication Events
  ACTIVATION_STARTED: 'Activation Started',
  ACTIVATION_PIN_GENERATED: 'Activation PIN Generated',
  ACTIVATION_COMPLETED: 'Activation Completed',
  LOGIN_STARTED: 'Login Started',
  LOGIN_SUCCESS: 'Login Success',
  LOGIN_FAILED: 'Login Failed',
  LOGOUT: 'Logout',
  OTP_REQUESTED: 'OTP Requested',
  OTP_VERIFIED: 'OTP Verified',
  
  // Navigation Events
  SCREEN_VIEWED: 'Screen Viewed',
  PAGE_VIEWED: 'Page Viewed',
  
  // Content Events
  CONTENT_VIEWED: 'Content Viewed',
  CONTENT_CLICKED: 'Content Clicked',
  VIDEO_STARTED: 'Video Started',
  VIDEO_PLAYED: 'Video Played',
  VIDEO_PAUSED: 'Video Paused',
  VIDEO_COMPLETED: 'Video Completed',
  VIDEO_PROGRESS: 'Video Progress',
  TRAILER_PLAYED: 'Trailer Played',
  
  // Search Events
  SEARCH_PERFORMED: 'Search Performed',
  SEARCH_RESULTS_VIEWED: 'Search Results Viewed',
  
  // User Actions
  ADD_TO_MYLIST: 'Added to My List',
  REMOVE_FROM_MYLIST: 'Removed from My List',
  SETTINGS_CHANGED: 'Settings Changed',
  SUBSCRIPTION_VIEWED: 'Subscription Viewed',
  
  // TV Specific
  REMOTE_KEY_PRESSED: 'Remote Key Pressed',
  SIDEBAR_NAVIGATED: 'Sidebar Navigated',
} as const;

// Event Properties Interfaces
export interface AppLaunchedProperties {
  platform: 'LG TV' | 'webOS';
  appVersion: string;
  osVersion?: string;
  deviceModel?: string;
  screenResolution?: string;
}

export interface ScreenViewedProperties {
  screenName: string;
  previousScreen?: string;
  timeOnPreviousScreen?: number; // in seconds
}

export interface ContentViewedProperties {
  contentId: string;
  contentTitle: string;
  contentType: 'movie' | 'series' | 'episode';
  genre?: string[];
  rating?: string;
  releaseYear?: number;
  duration?: number; // in seconds
  source?: string; // Where user came from (e.g., 'home_hero', 'movies_rail', 'search')
}

export interface ContentClickedProperties extends ContentViewedProperties {
  railName?: string;
  railPosition?: number;
  itemPosition?: number;
}

export interface VideoPlayProperties {
  contentId: string;
  contentTitle: string;
  contentType: 'movie' | 'series' | 'episode';
  videoQuality?: string;
  isTrailer?: boolean;
  episodeNumber?: number;
  seasonNumber?: number;
}

export interface VideoProgressProperties extends VideoPlayProperties {
  currentTime: number; // in seconds
  duration: number; // in seconds
  percentageCompleted: number; // 0-100
  playbackSpeed?: number;
}

export interface SearchProperties {
  searchQuery: string;
  resultsCount?: number;
  searchType?: 'content' | 'actor' | 'genre';
  selectedResult?: string;
}

export interface LoginProperties {
  method: 'pin' | 'phone' | 'otp' | 'password';
  success: boolean;
  errorMessage?: string;
  timeToComplete?: number; // in seconds
}

export interface SettingsChangedProperties {
  settingName: string;
  oldValue?: string | number | boolean;
  newValue: string | number | boolean;
  section: string; // e.g., 'profile', 'parental_control', 'account'
}

// Union type for all event properties
export type EventProperties =
  | AppLaunchedProperties
  | ScreenViewedProperties
  | ContentViewedProperties
  | ContentClickedProperties
  | VideoPlayProperties
  | VideoProgressProperties
  | SearchProperties
  | LoginProperties
  | SettingsChangedProperties
  | Record<string, any>;

// Analytics Service Interface
export interface AnalyticsService {
  initialize(): Promise<void>;
  isInitialized(): boolean;
  
  // User Management
  onUserLogin(userProfile: UserProfile): void;
  onUserLogout(): void;
  updateUserProfile(properties: Partial<UserProfile>): void;
  
  // Event Tracking
  trackEvent(eventName: string, properties?: EventProperties): void;
  trackScreenView(screenName: string, properties?: Record<string, any>): void;
  
  // Specialized tracking methods
  trackAppLaunched(properties?: AppLaunchedProperties): void;
  trackLogin(properties: LoginProperties): void;
  trackContentView(properties: ContentViewedProperties): void;
  trackVideoPlay(properties: VideoPlayProperties): void;
  trackVideoProgress(properties: VideoProgressProperties): void;
  trackSearch(properties: SearchProperties): void;
}

