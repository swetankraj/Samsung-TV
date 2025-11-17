// Universal Analytics Service
// Manages multiple analytics providers (CleverTap, Firebase, etc.)
// This is the main interface for analytics throughout the application

import type { IAnalyticsProvider } from './analytics/types';
import { CleverTapProvider } from './analytics/clevertapProvider';
// import { FirebaseProvider } from './analytics/firebaseProvider'; // Uncomment when ready to use
import type {
  UserProfile,
  EventProperties,
  AnalyticsService as IAnalyticsService,
  AppLaunchedProperties,
  LoginProperties,
  ContentViewedProperties,
  VideoPlayProperties,
  VideoProgressProperties,
  SearchProperties,
} from '../types/analytics';

/**
 * Universal Analytics Service
 * 
 * This service orchestrates multiple analytics providers.
 * Add or remove providers as needed without changing any component code.
 * 
 * Currently active: CleverTap
 * Future: Firebase, Mixpanel, Google Analytics, etc.
 */
class AnalyticsService implements IAnalyticsService {
  private providers: IAnalyticsProvider[] = [];
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;

  constructor() {
    // Register analytics providers here
    // Add or remove providers as needed - components don't need to change!
    
    // CleverTap (currently active)
    this.providers.push(new CleverTapProvider());
    
    // Firebase (uncomment when ready to use)
    // this.providers.push(new FirebaseProvider());
    
    // Add more providers as needed:
    // this.providers.push(new MixpanelProvider());
    // this.providers.push(new GoogleAnalyticsProvider());
  }

  /**
   * Initialize all analytics providers
   */
  async initialize(): Promise<void> {
    // Return existing initialization promise if already initializing
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    // Return immediately if already initialized
    if (this.initialized) {
      return Promise.resolve();
    }

    this.initializationPromise = this.performInitialization();
    return this.initializationPromise;
  }

  private async performInitialization(): Promise<void> {
    try {
      console.log(`🚀 Initializing ${this.providers.length} analytics provider(s)...`);

      // Initialize all providers in parallel
      const initPromises = this.providers.map(async (provider) => {
        try {
          await provider.initialize();
          console.log(`✅ ${provider.name} initialized successfully`);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to initialize:`, error);
          // Don't throw - allow other providers to initialize
        }
      });

      await Promise.allSettled(initPromises);

      // Check if at least one provider initialized successfully
      const hasInitializedProvider = this.providers.some(p => p.isInitialized());
      if (!hasInitializedProvider) {
        console.warn('⚠️ No analytics providers initialized successfully');
      }

      this.initialized = true;
      console.log('✅ Analytics service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize analytics service:', error);
      this.initialized = false;
      throw error;
    } finally {
      this.initializationPromise = null;
    }
  }

  /**
   * Check if analytics service is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Get list of active providers
   */
  getActiveProviders(): string[] {
    return this.providers
      .filter(p => p.isInitialized())
      .map(p => p.name);
  }

  /**
   * User logged in - send to all providers
   */
  onUserLogin(userProfile: UserProfile): void {
    if (!this.initialized) {
      console.warn('⚠️ Analytics not initialized. Skipping user login.');
      return;
    }

    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.onUserLogin(userProfile);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to process user login:`, error);
        }
      }
    });
  }

  /**
   * User logged out - notify all providers
   */
  onUserLogout(): void {
    if (!this.initialized) {
      return;
    }

    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.onUserLogout();
        } catch (error) {
          console.error(`❌ ${provider.name} failed to process user logout:`, error);
        }
      }
    });
  }

  /**
   * Update user profile - send to all providers
   */
  updateUserProfile(properties: Partial<UserProfile>): void {
    if (!this.initialized) {
      console.warn('⚠️ Analytics not initialized. Cannot update profile.');
      return;
    }

    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.updateUserProfile(properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to update user profile:`, error);
        }
      }
    });
  }

  /**
   * Track a custom event - send to all providers
   */
  trackEvent(eventName: string, properties?: EventProperties): void {
    if (!this.initialized) {
      console.warn('⚠️ Analytics not initialized. Skipping event:', eventName);
      return;
    }

    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackEvent(eventName, properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track event "${eventName}":`, error);
        }
      }
    });
  }

  /**
   * Track screen view - send to all providers
   */
  trackScreenView(screenName: string, properties?: Record<string, any>): void {
    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackScreenView(screenName, properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track screen view:`, error);
        }
      }
    });
  }

  /**
   * Track app launched - send to all providers
   */
  trackAppLaunched(properties?: AppLaunchedProperties): void {
    const defaultProperties: AppLaunchedProperties = {
      platform: 'LG TV',
      appVersion: '1.0.0',
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      ...properties,
    };

    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackAppLaunched(defaultProperties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track app launched:`, error);
        }
      }
    });
  }

  /**
   * Track login event - send to all providers
   */
  trackLogin(properties: LoginProperties): void {
    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackLogin(properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track login:`, error);
        }
      }
    });
  }

  /**
   * Track content view - send to all providers
   */
  trackContentView(properties: ContentViewedProperties): void {
    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackContentView(properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track content view:`, error);
        }
      }
    });
  }

  /**
   * Track video play - send to all providers
   */
  trackVideoPlay(properties: VideoPlayProperties): void {
    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackVideoPlay(properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track video play:`, error);
        }
      }
    });
  }

  /**
   * Track video progress - send to all providers
   */
  trackVideoProgress(properties: VideoProgressProperties): void {
    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackVideoProgress(properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track video progress:`, error);
        }
      }
    });
  }

  /**
   * Track search - send to all providers
   */
  trackSearch(properties: SearchProperties): void {
    this.providers.forEach(provider => {
      if (provider.isInitialized()) {
        try {
          provider.trackSearch(properties);
        } catch (error) {
          console.error(`❌ ${provider.name} failed to track search:`, error);
        }
      }
    });
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();

