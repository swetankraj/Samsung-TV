// CleverTap Analytics Provider
// Provider-specific implementation for CleverTap

import clevertap from 'clevertap-web-sdk';
import { clevertapConfig, validateCleverTapConfig } from '../../config/clevertap.config';
import type { IAnalyticsProvider } from './types';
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
import { AnalyticsEvent } from '../../types/analytics';

export class CleverTapProvider implements IAnalyticsProvider {
  readonly name = 'CleverTap';
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;
  private eventQueue: Array<{ eventName: string; properties?: EventProperties }> = [];
  private readonly MAX_QUEUE_SIZE = 100;

  /**
   * Initialize CleverTap SDK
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
      // Validate configuration
      const validation = validateCleverTapConfig();
      if (!validation.valid) {
        console.warn('[CleverTap] ⚠️ Configuration is invalid:', validation.errors);
        if (clevertapConfig.enableLogging) {
          validation.errors.forEach(error => console.error(`[CleverTap] ${error}`));
        }
        // In development, continue with warning. In production, you might want to throw.
        if (import.meta.env.MODE === 'production') {
          throw new Error('CleverTap configuration is invalid');
        }
      }

      // Initialize CleverTap
      clevertap.init(clevertapConfig.accountId, clevertapConfig.region, clevertapConfig.passcode);

      // Privacy settings
      clevertap.privacy.push({ optOut: false }); // User has opted in
      clevertap.privacy.push({ useIP: clevertapConfig.useIP });

      // Set debug level
      if (clevertapConfig.enableLogging) {
        clevertap.setLogLevel(3); // 0: off, 1: error, 2: info, 3: debug
      } else {
        clevertap.setLogLevel(0);
      }

      // Enable offline mode
      if (clevertapConfig.enableOffline) {
        clevertap.setOffline(false); // false = online mode, events will be sent
      }

      this.initialized = true;
      console.log('[CleverTap] ✅ Initialized successfully');

      // Process any queued events
      this.processEventQueue();
    } catch (error) {
      console.error('[CleverTap] ❌ Failed to initialize:', error);
      this.initialized = false;
      throw error;
    } finally {
      this.initializationPromise = null;
    }
  }

  /**
   * Check if CleverTap is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * User logged in - set user profile
   */
  onUserLogin(userProfile: UserProfile): void {
    if (!this.initialized) {
      console.warn('[CleverTap] ⚠️ Not initialized. Skipping user login.');
      return;
    }

    try {
      // Format user profile for CleverTap
      const profile: Record<string, any> = {
        Identity: userProfile.identity,
      };

      // Add optional fields
      if (userProfile.name) profile.Name = userProfile.name;
      if (userProfile.email) profile.Email = userProfile.email;
      if (userProfile.phone) profile.Phone = userProfile.phone;
      
      // Custom properties
      if (userProfile.accountStatus) profile['Account Status'] = userProfile.accountStatus;
      if (userProfile.subscriptionType) profile['Subscription Type'] = userProfile.subscriptionType;
      if (userProfile.profileType) profile['Profile Type'] = userProfile.profileType;
      if (userProfile.customerType) profile['Customer Type'] = userProfile.customerType;
      if (userProfile.locale) profile.Locale = userProfile.locale;
      if (userProfile.country) profile.Country = userProfile.country;
      if (userProfile.vipStatus) profile['VIP Status'] = userProfile.vipStatus;
      if (userProfile.parentalControl) profile['Parental Control'] = userProfile.parentalControl;

      // Timestamps
      if (userProfile.registeredAt) {
        profile['Registered At'] = this.formatDate(userProfile.registeredAt);
      }
      if (userProfile.lastLoginAt) {
        profile['Last Login'] = this.formatDate(userProfile.lastLoginAt);
      }

      // Push profile to CleverTap
      clevertap.onUserLogin.push({
        Site: profile,
      });

      console.log('[CleverTap] ✅ User profile sent:', userProfile.identity);
    } catch (error) {
      console.error('[CleverTap] ❌ Failed to send user profile:', error);
    }
  }

  /**
   * User logged out
   */
  onUserLogout(): void {
    if (!this.initialized) {
      return;
    }

    try {
      // Track logout event
      this.trackEvent(AnalyticsEvent.LOGOUT);
      console.log('[CleverTap] ✅ User logout tracked');
    } catch (error) {
      console.error('[CleverTap] ❌ Failed to track logout:', error);
    }
  }

  /**
   * Update user profile properties
   */
  updateUserProfile(properties: Partial<UserProfile>): void {
    if (!this.initialized) {
      console.warn('[CleverTap] ⚠️ Not initialized. Cannot update profile.');
      return;
    }

    try {
      const profile: Record<string, any> = {};

      // Map properties to CleverTap format
      if (properties.name) profile.Name = properties.name;
      if (properties.email) profile.Email = properties.email;
      if (properties.phone) profile.Phone = properties.phone;
      if (properties.accountStatus) profile['Account Status'] = properties.accountStatus;
      if (properties.subscriptionType) profile['Subscription Type'] = properties.subscriptionType;
      if (properties.locale) profile.Locale = properties.locale;
      if (properties.country) profile.Country = properties.country;

      clevertap.profile.push({
        Site: profile,
      });

      console.log('[CleverTap] ✅ User profile updated');
    } catch (error) {
      console.error('[CleverTap] ❌ Failed to update user profile:', error);
    }
  }

  /**
   * Track a custom event
   */
  trackEvent(eventName: string, properties?: EventProperties): void {
    if (!this.initialized) {
      // Queue event if not initialized
      this.queueEvent(eventName, properties);
      return;
    }

    try {
      if (properties) {
        clevertap.event.push(eventName, this.sanitizeProperties(properties));
      } else {
        clevertap.event.push(eventName);
      }

      if (clevertapConfig.enableLogging) {
        console.log(`[CleverTap] 📊 Event tracked: ${eventName}`, properties);
      }
    } catch (error) {
      console.error(`[CleverTap] ❌ Failed to track event "${eventName}":`, error);
    }
  }

  /**
   * Track screen view
   */
  trackScreenView(screenName: string, properties?: Record<string, any>): void {
    this.trackEvent(AnalyticsEvent.SCREEN_VIEWED, {
      screenName,
      ...properties,
    });
  }

  /**
   * Track app launched
   */
  trackAppLaunched(properties?: AppLaunchedProperties): void {
    const defaultProperties: AppLaunchedProperties = {
      platform: 'LG TV',
      appVersion: '1.0.0',
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      ...properties,
    };

    this.trackEvent(AnalyticsEvent.APP_LAUNCHED, defaultProperties);
  }

  /**
   * Track login event
   */
  trackLogin(properties: LoginProperties): void {
    if (properties.success) {
      this.trackEvent(AnalyticsEvent.LOGIN_SUCCESS, properties);
    } else {
      this.trackEvent(AnalyticsEvent.LOGIN_FAILED, properties);
    }
  }

  /**
   * Track content view
   */
  trackContentView(properties: ContentViewedProperties): void {
    this.trackEvent(AnalyticsEvent.CONTENT_VIEWED, properties);
  }

  /**
   * Track video play
   */
  trackVideoPlay(properties: VideoPlayProperties): void {
    const eventName = properties.isTrailer
      ? AnalyticsEvent.TRAILER_PLAYED
      : AnalyticsEvent.VIDEO_PLAYED;
    
    this.trackEvent(eventName, properties);
  }

  /**
   * Track video progress
   */
  trackVideoProgress(properties: VideoProgressProperties): void {
    this.trackEvent(AnalyticsEvent.VIDEO_PROGRESS, properties);
  }

  /**
   * Track search
   */
  trackSearch(properties: SearchProperties): void {
    this.trackEvent(AnalyticsEvent.SEARCH_PERFORMED, properties);
  }

  // --- Private Helper Methods ---

  /**
   * Queue event if CleverTap is not initialized
   */
  private queueEvent(eventName: string, properties?: EventProperties): void {
    if (this.eventQueue.length >= this.MAX_QUEUE_SIZE) {
      console.warn('[CleverTap] ⚠️ Event queue is full. Dropping oldest event.');
      this.eventQueue.shift();
    }

    this.eventQueue.push({ eventName, properties });
    console.log(`[CleverTap] 📦 Event queued: ${eventName} (Queue size: ${this.eventQueue.length})`);
  }

  /**
   * Process queued events
   */
  private processEventQueue(): void {
    if (!this.initialized || this.eventQueue.length === 0) {
      return;
    }

    console.log(`[CleverTap] 📤 Processing ${this.eventQueue.length} queued events...`);

    while (this.eventQueue.length > 0) {
      const event = this.eventQueue.shift();
      if (event) {
        this.trackEvent(event.eventName, event.properties);
      }
    }
  }

  /**
   * Sanitize properties for CleverTap
   */
  private sanitizeProperties(properties: EventProperties): Record<string, any> {
    const sanitized: Record<string, any> = {};

    for (const [key, value] of Object.entries(properties)) {
      // CleverTap doesn't accept undefined or null values
      if (value === undefined || value === null) {
        continue;
      }

      // Convert dates to timestamp or ISO string
      if (value instanceof Date) {
        sanitized[key] = value.toISOString();
      } else if (Array.isArray(value)) {
        // CleverTap accepts arrays
        sanitized[key] = value;
      } else if (typeof value === 'object') {
        // Flatten nested objects (CleverTap prefers flat structure)
        sanitized[key] = JSON.stringify(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * Format date for CleverTap
   */
  private formatDate(date: Date | string): string {
    if (typeof date === 'string') {
      return new Date(date).toISOString();
    }
    return date.toISOString();
  }
}

