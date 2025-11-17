# Analytics Architecture - Multi-Provider Pattern

## 🏗️ Overview

The analytics system is built using the **Provider Pattern** to support multiple analytics services simultaneously. This allows you to easily add, remove, or switch between analytics providers (CleverTap, Firebase, Mixpanel, etc.) without changing any component code.

## 📁 File Structure

```
src/
├── services/
│   ├── analyticsService.ts              # Universal analytics manager
│   └── analytics/
│       ├── types.ts                     # Provider interface definition
│       ├── clevertapProvider.ts         # CleverTap implementation
│       └── firebaseProvider.ts          # Firebase implementation (placeholder)
├── hooks/
│   └── useAnalytics.ts                  # React hooks (unchanged)
├── types/
│   └── analytics.ts                     # Event & property types
└── config/
    └── clevertap.config.ts              # CleverTap configuration
```

## 🎯 Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│              Your Components                        │
│   (HomeScreen, MoviesPage, VideoPlayer, etc.)      │
└───────────────────┬─────────────────────────────────┘
                    │
                    │ Uses hooks
                    ▼
┌─────────────────────────────────────────────────────┐
│          useAnalytics Hooks                         │
│   (usePageTracking, useContentTracking, etc.)      │
└───────────────────┬─────────────────────────────────┘
                    │
                    │ Calls methods on
                    ▼
┌─────────────────────────────────────────────────────┐
│         analyticsService (Singleton)                │
│                                                     │
│  - Manages multiple providers                      │
│  - Routes events to all active providers           │
│  - Handles initialization & errors                 │
└───────────┬────────────────────┬────────────────────┘
            │                    │
            ▼                    ▼
┌─────────────────────┐  ┌──────────────────────┐
│  CleverTap Provider │  │  Firebase Provider   │
│   (Active)          │  │   (Future)           │
└─────────────────────┘  └──────────────────────┘
```

## 🔌 Provider Interface

All analytics providers must implement the `IAnalyticsProvider` interface:

```typescript
interface IAnalyticsProvider {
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
```

## 🚀 How It Works

### 1. **Initialization**

```typescript
// In analyticsService.ts constructor:
constructor() {
  // Register providers
  this.providers.push(new CleverTapProvider());
  // this.providers.push(new FirebaseProvider()); // Add when ready
}

// When initialize() is called:
// - All providers are initialized in parallel
// - Failures don't affect other providers
// - App continues even if all analytics fail
```

### 2. **Event Routing**

When you call `analyticsService.trackEvent()`:

```typescript
trackEvent(eventName: string, properties?: EventProperties): void {
  // Event is sent to ALL initialized providers
  this.providers.forEach(provider => {
    if (provider.isInitialized()) {
      try {
        provider.trackEvent(eventName, properties);
      } catch (error) {
        // Error logged but doesn't affect other providers
        console.error(`${provider.name} failed:`, error);
      }
    }
  });
}
```

### 3. **Component Usage** (Unchanged!)

Components use the same hooks and methods:

```typescript
import { usePageTracking } from '../hooks/useAnalytics';

function MyPage() {
  usePageTracking('My Page');  // Sent to ALL providers
  return <div>...</div>;
}
```

## ➕ Adding a New Provider

### Step 1: Install SDK

```bash
npm install firebase
# or
npm install mixpanel-browser
```

### Step 2: Create Provider Class

Create `src/services/analytics/firebaseProvider.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAnalytics, logEvent } from 'firebase/analytics';
import type { IAnalyticsProvider } from './types';

export class FirebaseProvider implements IAnalyticsProvider {
  readonly name = 'Firebase';
  private analytics: any;
  private initialized = false;

  async initialize(): Promise<void> {
    const app = initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    });
    this.analytics = getAnalytics(app);
    this.initialized = true;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  trackEvent(eventName: string, properties?: any): void {
    logEvent(this.analytics, eventName, properties);
  }

  // Implement other methods...
}
```

### Step 3: Register Provider

In `src/services/analyticsService.ts`:

```typescript
import { FirebaseProvider } from './analytics/firebaseProvider';

constructor() {
  this.providers.push(new CleverTapProvider());
  this.providers.push(new FirebaseProvider());  // ✅ Add this line
}
```

### Step 4: Add Environment Variables

In `.env`:

```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
```

**That's it!** Firebase is now tracking all events alongside CleverTap. 🎉

## 🔧 Managing Providers

### Check Active Providers

```typescript
import { analyticsService } from './services/analyticsService';

console.log('Active providers:', analyticsService.getActiveProviders());
// Output: ['CleverTap', 'Firebase']
```

### Conditional Provider Registration

```typescript
constructor() {
  // Always use CleverTap
  this.providers.push(new CleverTapProvider());
  
  // Only use Firebase in production
  if (import.meta.env.MODE === 'production') {
    this.providers.push(new FirebaseProvider());
  }
  
  // Only use Mixpanel for premium users
  if (isPremiumUser()) {
    this.providers.push(new MixpanelProvider());
  }
}
```

## ✅ Benefits of This Architecture

### 1. **Zero Component Changes**
Add or remove analytics providers without touching any component code.

```typescript
// Your components stay the same:
usePageTracking('Home Screen');  // Works with 1 or 10 providers
```

### 2. **Parallel Tracking**
Events are sent to multiple analytics services simultaneously.

```typescript
trackEvent('Button Clicked', { buttonName: 'Subscribe' });
// ✅ Sent to CleverTap
// ✅ Sent to Firebase  
// ✅ Sent to Mixpanel
// All at once!
```

### 3. **Resilient**
One provider failing doesn't affect others.

```typescript
// If CleverTap fails, Firebase still works
// If Firebase fails, CleverTap still works
// App continues normally regardless
```

### 4. **Type-Safe**
TypeScript ensures all providers implement the same interface.

```typescript
// Compile error if provider doesn't implement required methods
export class MyProvider implements IAnalyticsProvider {
  // Must implement ALL methods or get type error
}
```

### 5. **Easy Testing**
Mock providers for testing without affecting real analytics.

```typescript
class MockProvider implements IAnalyticsProvider {
  // Simple mock implementation for tests
  trackEvent(name: string) { 
    console.log('Mock event:', name);
  }
}
```

### 6. **A/B Testing Analytics**
Run multiple analytics providers simultaneously to compare data accuracy.

```typescript
// Track same events in CleverTap and Firebase
// Compare results to validate analytics accuracy
```

## 🎯 Current Setup

### Active Providers
- ✅ **CleverTap** - Fully implemented and active

### Placeholders (Ready to Implement)
- 🔲 **Firebase** - Placeholder created, ready to implement
- 🔲 **Mixpanel** - Can be added easily
- 🔲 **Google Analytics** - Can be added easily
- 🔲 **Amplitude** - Can be added easily

## 📝 Best Practices

### 1. **Provider Independence**
Each provider should be independent and not depend on others.

```typescript
// ✅ Good
class FirebaseProvider {
  trackEvent(name: string) {
    // Firebase-specific implementation
  }
}

// ❌ Bad
class FirebaseProvider {
  trackEvent(name: string) {
    // Don't call other providers
    clevertapProvider.trackEvent(name);
  }
}
```

### 2. **Error Handling**
Always catch errors in provider methods to prevent cascading failures.

```typescript
// Already implemented in analyticsService.ts
this.providers.forEach(provider => {
  try {
    provider.trackEvent(eventName, properties);
  } catch (error) {
    console.error(`${provider.name} failed:`, error);
    // Other providers continue
  }
});
```

### 3. **Consistent Event Names**
Use the same event names across all providers.

```typescript
// ✅ Good - Same event name for all providers
AnalyticsEvent.CONTENT_VIEWED

// ❌ Bad - Different names per provider
CleverTapEvent.CONTENT_VIEW
FirebaseEvent.VIEW_CONTENT
```

### 4. **Provider-Specific Features**
For provider-specific features, check the provider instance.

```typescript
// Example: CleverTap has push notifications
if (provider instanceof CleverTapProvider) {
  provider.setupPushNotifications();
}
```

## 🔍 Debugging

### Check Provider Status

```typescript
import { analyticsService } from './services/analyticsService';

console.log('Initialized:', analyticsService.isInitialized());
console.log('Active providers:', analyticsService.getActiveProviders());
```

### Enable Verbose Logging

Each provider has logging prefixes:

```
[CleverTap] ✅ Initialized successfully
[CleverTap] 📊 Event tracked: Content Viewed
[Firebase] ✅ Initialized successfully
[Firebase] 📊 Event tracked: Content Viewed
```

## 🚀 Future Enhancements

### 1. **Event Filtering**
Send specific events to specific providers:

```typescript
trackEvent(eventName, properties, {
  providers: ['CleverTap', 'Firebase'],  // Only these
});
```

### 2. **Priority Levels**
Handle critical vs non-critical events differently:

```typescript
trackEvent(eventName, properties, {
  priority: 'high',  // Retry on failure
  // or
  priority: 'low',   // Fire and forget
});
```

### 3. **Event Transformation**
Transform events for different providers:

```typescript
interface ProviderAdapter {
  transformEvent(event: Event): ProviderSpecificEvent;
}
```

### 4. **Offline Queue**
Centralized offline queue for all providers:

```typescript
class AnalyticsService {
  private offlineQueue: Event[] = [];
  // Queue events when offline, flush when online
}
```

## 📚 References

- [Provider Pattern](https://refactoring.guru/design-patterns/provider)
- [Interface Segregation Principle](https://en.wikipedia.org/wiki/Interface_segregation_principle)
- [Dependency Inversion Principle](https://en.wikipedia.org/wiki/Dependency_inversion_principle)

---

**Architecture Version:** 2.0  
**Last Updated:** November 6, 2025  
**Status:** ✅ Production Ready

