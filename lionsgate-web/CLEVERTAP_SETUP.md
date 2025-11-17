# CleverTap Integration Setup Guide

This guide will help you set up and configure CleverTap analytics for the LG Lionsgate Play TV application.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Event Tracking](#event-tracking)
- [Debugging](#debugging)
- [Best Practices](#best-practices)

## ✅ Prerequisites

Before setting up CleverTap, make sure you have:

1. **CleverTap Account**: Sign up at [https://clevertap.com](https://clevertap.com)
2. **Project Credentials**:
   - Account ID (e.g., `TEST-4W7-8RK-R67Z`)
   - Passcode (token from CleverTap dashboard)
   - Region (e.g., `in1`, `us1`, `eu1`, `sg1`)

## 🚀 Installation

The CleverTap Web SDK has already been installed in this project:

```bash
npm install clevertap-web-sdk
```

## ⚙️ Configuration

### 1. Environment Variables

Create a `.env` file in the project root (or update your existing one) with your CleverTap credentials:

```bash
# CleverTap Analytics Configuration
VITE_CLEVERTAP_ACCOUNT_ID=TEST-4W7-8RK-R67Z
VITE_CLEVERTAP_PASSCODE=your_actual_passcode_here
VITE_CLEVERTAP_REGION=in1
```

**⚠️ Important:** Never commit your `.env` file to version control. The `.env` file is already in `.gitignore`.

### 2. Finding Your CleverTap Credentials

1. Log in to [CleverTap Dashboard](https://dashboard.clevertap.com)
2. Navigate to **Settings** → **Project** (gear icon in sidebar)
3. Under **Project Credentials**, you'll find:
   - **Project ID** (this is your Account ID)
   - **Passcode** (click "View" to reveal)
   - **Region** (shown in the URL or API section)

### 3. Configuration File

The CleverTap configuration is centralized in `src/config/clevertap.config.ts`:

```typescript
// Environment-based configuration
const CLEVERTAP_CREDENTIALS = {
  development: {
    accountId: 'TEST-4W7-8RK-R67Z',
    passcode: import.meta.env.VITE_CLEVERTAP_PASSCODE || 'YOUR_PASSCODE_HERE',
    region: 'in1',
  },
  staging: {
    accountId: 'TEST-4W7-8RK-R67Z',
    passcode: import.meta.env.VITE_CLEVERTAP_PASSCODE || 'YOUR_PASSCODE_HERE',
    region: 'in1',
  },
  production: {
    accountId: import.meta.env.VITE_CLEVERTAP_ACCOUNT_ID || 'TEST-4W7-8RK-R67Z',
    passcode: import.meta.env.VITE_CLEVERTAP_PASSCODE || 'YOUR_PASSCODE_HERE',
    region: import.meta.env.VITE_CLEVERTAP_REGION || 'in1',
  },
};
```

## 📖 Usage

### Automatic Initialization

CleverTap is automatically initialized when the app starts in `App.tsx`:

```typescript
import { analyticsService } from './services/analyticsService';

useEffect(() => {
  const initializeAnalytics = async () => {
    try {
      await analyticsService.initialize();
      analyticsService.trackAppLaunched({
        platform: 'LG TV',
        appVersion: '1.0.0',
        screenResolution: `${window.screen.width}x${window.screen.height}`,
      });
    } catch (error) {
      console.error('Failed to initialize analytics:', error);
    }
  };
  
  initializeAnalytics();
}, []);
```

### Using Analytics Hooks

The easiest way to track events is using the provided React hooks:

#### 1. Page Tracking

```typescript
import { usePageTracking } from '../hooks/useAnalytics';

function MyPage() {
  // Automatically tracks page views when component mounts or route changes
  usePageTracking('My Page Name');
  
  return <div>Page content</div>;
}
```

#### 2. Content Tracking

```typescript
import { useContentTracking } from '../hooks/useAnalytics';

function ContentCard({ content }) {
  const { trackContentClick } = useContentTracking();
  
  const handleClick = () => {
    trackContentClick({
      contentId: content.id,
      contentTitle: content.title,
      contentType: 'movie',
      genre: content.genres,
      railName: 'Featured Movies',
      itemPosition: 5,
    });
  };
  
  return <div onClick={handleClick}>...</div>;
}
```

#### 3. Video Tracking

```typescript
import { useVideoTracking } from '../hooks/useAnalytics';

function VideoPlayer({ videoData }) {
  const { trackVideoStart, trackVideoPlay, trackVideoPause, trackVideoComplete } = useVideoTracking();
  
  // Track video events
  useEffect(() => {
    trackVideoStart({
      contentId: videoData.id,
      contentTitle: videoData.title,
      contentType: 'movie',
    });
  }, []);
  
  return <Player />;
}
```

#### 4. Custom Events

```typescript
import { useAnalytics } from '../hooks/useAnalytics';

function MyComponent() {
  const { trackEvent } = useAnalytics();
  
  const handleAction = () => {
    trackEvent('Custom Event Name', {
      property1: 'value1',
      property2: 123,
      property3: true,
    });
  };
  
  return <button onClick={handleAction}>Do Something</button>;
}
```

## 📊 Event Tracking

### Automatically Tracked Events

The following events are automatically tracked:

1. **App Lifecycle**
   - `App Launched` - When app starts
   - `Session Started` - New user session

2. **Authentication**
   - `Activation PIN Generated` - When activation PIN is created
   - `Activation Completed` - When device is activated
   - `OTP Requested` - When OTP is sent
   - `OTP Verified` - When OTP is validated
   - `Login Success` - Successful login
   - `Logout` - User logs out

3. **Navigation**
   - `Screen Viewed` - Every page/screen view
   - Tracks: screen name, previous screen, time on previous screen

4. **User Profile**
   - Automatically synced on login with:
     - Identity (user ID)
     - Name, Email, Phone
     - Account Status
     - Subscription Type
     - Profile Type
     - VIP Status
     - Parental Control settings
     - Country, Locale

### Available Events

All events are defined in `src/types/analytics.ts`:

```typescript
export enum AnalyticsEvent {
  // App Lifecycle
  APP_LAUNCHED = 'App Launched',
  SESSION_START = 'Session Started',
  
  // Authentication
  ACTIVATION_STARTED = 'Activation Started',
  LOGIN_SUCCESS = 'Login Success',
  LOGIN_FAILED = 'Login Failed',
  LOGOUT = 'Logout',
  
  // Content
  CONTENT_VIEWED = 'Content Viewed',
  CONTENT_CLICKED = 'Content Clicked',
  VIDEO_STARTED = 'Video Started',
  VIDEO_PLAYED = 'Video Played',
  VIDEO_PAUSED = 'Video Paused',
  VIDEO_COMPLETED = 'Video Completed',
  VIDEO_PROGRESS = 'Video Progress',
  TRAILER_PLAYED = 'Trailer Played',
  
  // User Actions
  SEARCH_PERFORMED = 'Search Performed',
  ADD_TO_MYLIST = 'Added to My List',
  REMOVE_FROM_MYLIST = 'Removed from My List',
  SETTINGS_CHANGED = 'Settings Changed',
  
  // ... and more
}
```

### Custom Event Properties

You can track custom properties with any event:

```typescript
analyticsService.trackEvent('Content Viewed', {
  contentId: '12345',
  contentTitle: 'John Wick',
  contentType: 'movie',
  genre: ['Action', 'Thriller'],
  rating: 'R',
  releaseYear: 2014,
  duration: 5400, // in seconds
  source: 'home_hero',
});
```

## 🐛 Debugging

### Enable Debug Mode

Debug mode is automatically enabled in development. You'll see console logs for:
- CleverTap initialization
- Events being tracked
- User profile updates
- Queue operations

To manually check CleverTap status:

```typescript
import { analyticsService } from './services/analyticsService';

// Check if initialized
console.log('CleverTap initialized:', analyticsService.isInitialized());
```

### View Events in CleverTap Dashboard

1. Go to [CleverTap Dashboard](https://dashboard.clevertap.com)
2. Navigate to **Events** → **Live Events**
3. You should see real-time events coming in
4. Events may take 1-2 minutes to appear

### Common Issues

#### Events Not Showing Up

1. **Check Configuration**
   ```typescript
   import { validateCleverTapConfig } from './config/clevertap.config';
   const validation = validateCleverTapConfig();
   console.log('Config valid:', validation.valid);
   console.log('Errors:', validation.errors);
   ```

2. **Check Network**
   - Open browser DevTools → Network tab
   - Look for requests to `wizrocket.com` or `clevertap.com`
   - Check for any 401/403 errors (authentication issues)

3. **Check Console**
   - Look for CleverTap initialization logs
   - Check for any error messages

#### User Profile Not Syncing

- Ensure `onUserLogin` is called after successful login
- Check that user ID is not empty
- Verify CleverTap is initialized before calling `onUserLogin`

## 🎯 Best Practices

### 1. Event Naming

- Use **Title Case** for event names: `"Video Started"` not `"video_started"`
- Be descriptive but concise: `"Content Clicked"` not `"User Clicked Content Card"`
- Use consistent naming across the app

### 2. Property Naming

- Use **camelCase** for property names: `contentId` not `content_id`
- Avoid nested objects (CleverTap flattens them)
- Use consistent types (don't mix strings and numbers for same property)

### 3. User Properties

- Update user profile only when properties actually change
- Don't track PII (Personally Identifiable Information) unless necessary
- Use predefined property names when possible (Name, Email, Phone)

### 4. Performance

- Events are queued if CleverTap isn't initialized yet
- Don't track events in tight loops (use debouncing/throttling)
- Video progress is tracked every 30 seconds by default (adjust if needed)

### 5. Privacy

- Obtain user consent before tracking (if required by law)
- Allow users to opt out of tracking
- Don't track sensitive information

### 6. Testing

- Test in development mode first
- Verify events appear in CleverTap dashboard before production
- Use test accounts to avoid polluting production data

## 🔒 Security

1. **Never commit credentials**: Keep `.env` file out of version control
2. **Use environment variables**: Different credentials for dev/staging/prod
3. **Rotate passcodes**: Change CleverTap passcode if compromised
4. **Restrict access**: Limit who can access CleverTap dashboard

## 📚 Additional Resources

- [CleverTap Documentation](https://developer.clevertap.com/docs/web-quickstart-guide)
- [CleverTap Web SDK GitHub](https://github.com/CleverTap/clevertap-web-sdk)
- [CleverTap Support](https://support.clevertap.com/)

## 🆘 Support

If you encounter issues:

1. Check this documentation
2. Review CleverTap dashboard for errors
3. Check browser console for error messages
4. Contact CleverTap support: support@clevertap.com

---

**Last Updated:** November 6, 2025
**Version:** 1.0.0

