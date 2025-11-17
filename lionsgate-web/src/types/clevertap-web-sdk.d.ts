// Type definitions for clevertap-web-sdk
// This file provides TypeScript types for the CleverTap Web SDK

declare module 'clevertap-web-sdk' {
  interface CleverTapAPI {
    /**
     * Initialize CleverTap
     * @param accountId - CleverTap Account ID
     * @param region - CleverTap region (e.g., 'in1', 'us1', 'eu1', 'sg1')
     * @param passcode - CleverTap passcode/token
     */
    init(accountId: string, region?: string, passcode?: string): void;

    /**
     * Set log level for debugging
     * @param level - 0: off, 1: error, 2: info, 3: debug
     */
    setLogLevel(level: number): void;

    /**
     * Set offline mode
     * @param offline - true for offline mode, false for online mode
     */
    setOffline(offline: boolean): void;

    /**
     * Privacy settings
     */
    privacy: {
      push(config: { optOut?: boolean; useIP?: boolean }): void;
    };

    /**
     * User login - set user profile
     */
    onUserLogin: {
      push(profile: { Site: Record<string, any> }): void;
    };

    /**
     * Update user profile
     */
    profile: {
      push(profile: { Site: Record<string, any> }): void;
    };

    /**
     * Track custom events
     */
    event: {
      push(eventName: string, properties?: Record<string, any>): void;
    };

    /**
     * Get CleverTap ID
     */
    getCleverTapID(): string | undefined;

    /**
     * Notification settings (for future use)
     */
    notifications?: {
      push(config: Record<string, any>): void;
    };
  }

  const clevertap: CleverTapAPI;
  export default clevertap;
}

