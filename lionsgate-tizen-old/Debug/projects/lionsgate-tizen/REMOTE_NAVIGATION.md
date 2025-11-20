# Samsung TV Remote Control Navigation Guide

Complete guide for Samsung TV remote control integration in your Lionsgate Play app.

## 🎮 How It Works

### Architecture

```
Samsung TV Remote
       ↓
   Tizen APIs
       ↓
  main.js (Wrapper)
       ↓
   postMessage
       ↓
  App.tsx (React)
       ↓
KeyboardEvent dispatch
       ↓
useRemoteControl hooks
       ↓
  Your Components
```

## 🔑 Supported Keys

### Navigation Keys
- **Arrow Up** (38) - Navigate up
- **Arrow Down** (40) - Navigate down
- **Arrow Left** (37) - Navigate left
- **Arrow Right** (39) - Navigate right
- **Enter** (13) - Select/Confirm

### Special Keys
- **Back** (10009) - Go back / Navigate to previous screen
- **Exit/Home** (10182) - Exit app or return to home

### Media Control Keys
- **Play** (415) - Play video
- **Pause** (19) - Pause video
- **Stop** (413) - Stop playback
- **Play/Pause** (10252) - Toggle play/pause
- **Rewind** (412) - Rewind video
- **Fast Forward** (417) - Fast forward video

### Color Buttons
- **Red** (403) - Custom action
- **Green** (404) - Custom action
- **Yellow** (405) - Custom action
- **Blue** (406) - Custom action

### Number Keys (0-9)
- **0-9** (48-57) - Numeric input

### Additional Keys
- **Menu** (18) - Open menu
- **Info** (457) - Show info
- **Tools** (10135) - Tools/Settings
- **Volume Up** (447) - Increase volume
- **Volume Down** (448) - Decrease volume
- **Mute** (449) - Mute/unmute
- **Channel Up** (427) - Next channel
- **Channel Down** (428) - Previous channel

## 📝 Implementation Details

### 1. Key Registration (main.js)

Keys are registered with Tizen TV Input Device API:

```javascript
const remoteKeys = [
    'MediaPlay',
    'MediaPause',
    'MediaStop',
    'MediaRewind',
    'MediaFastForward',
    'MediaPlayPause',
    'ColorF0Red',
    'ColorF1Green',
    'ColorF2Yellow',
    'ColorF3Blue',
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
];

remoteKeys.forEach(function(key) {
    tizen.tvinputdevice.registerKey(key);
});
```

### 2. Key Event Handling (main.js)

All key presses are captured and forwarded to React app:

```javascript
window.addEventListener('keydown', function(e) {
    const keyCode = e.keyCode;
    const keyName = getKeyName(keyCode);
    
    // Prevent default for TV keys
    if (Object.values(RemoteKeys).includes(keyCode)) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    // Forward to React app
    sendMessageToIframe({
        type: 'REMOTE_KEY',
        keyCode: keyCode,
        keyName: keyName,
        key: e.key
    });
});
```

### 3. React App Integration (App.tsx)

React app receives keys and dispatches them as native keyboard events:

```typescript
case 'REMOTE_KEY': {
    console.log('🎮 Remote key:', message.keyName);
    
    // Dispatch as keyboard event
    const keyEvent = new KeyboardEvent('keydown', {
        keyCode: message.keyCode,
        which: message.keyCode,
        key: message.key || '',
        bubbles: true,
        cancelable: true
    });
    document.dispatchEvent(keyEvent);
    break;
}
```

### 4. Component Usage (useRemoteControl)

Your components use the existing `useRemoteControl` hook:

```typescript
import { useRemoteControl, RemoteKey } from '../hooks/useRemoteControl';

function MyComponent() {
    useRemoteControl((keyCode, event) => {
        switch (keyCode) {
            case RemoteKey.ARROW_UP:
                // Handle up
                break;
            case RemoteKey.ARROW_DOWN:
                // Handle down
                break;
            case RemoteKey.ENTER:
                // Handle select
                break;
            case RemoteKey.BACK:
                // Handle back
                break;
        }
    });
    
    return <div>My Component</div>;
}
```

## 🔧 Key Event Flow

### Example: User Presses "Arrow Down"

1. **Samsung TV Remote** - User presses ↓ button
2. **Tizen OS** - Captures key press (keyCode: 40)
3. **main.js** - `keydown` event listener receives event
4. **main.js** - Logs: "🎮 Remote key pressed: DOWN (40)"
5. **main.js** - Calls `sendMessageToIframe()` with:
   ```javascript
   {
       type: 'REMOTE_KEY',
       keyCode: 40,
       keyName: 'DOWN',
       key: 'ArrowDown'
   }
   ```
6. **App.tsx** - `handleWrapperMessage()` receives message
7. **App.tsx** - Creates and dispatches KeyboardEvent
8. **useRemoteControl** - Hook captures event
9. **Your Component** - Handles the DOWN key action

## 🎯 Special Key Behaviors

### Back Button (10009)

The Back button has special handling:

```javascript
// In main.js
if (keyCode === RemoteKeys.BACK) {
    // Send to React app
    sendMessageToIframe({
        type: 'REMOTE_KEY',
        keyCode: keyCode,
        keyName: 'BACK'
    });
    
    // Also send BACK_BUTTON for backwards compatibility
    sendMessageToIframe({
        type: 'BACK_BUTTON'
    });
}
```

```typescript
// In App.tsx
case 'BACK_BUTTON':
    if (window.location.pathname === '/' || window.location.pathname === '/home') {
        // At root - exit app
        window.parent.postMessage({ type: 'EXIT_APP' }, '*');
    } else {
        // Navigate back
        window.history.back();
    }
    break;
```

### Number Keys

Number keys include the actual number value:

```javascript
// In main.js
if (keyCode >= RemoteKeys.NUM_0 && keyCode <= RemoteKeys.NUM_9) {
    sendMessageToIframe({
        type: 'REMOTE_KEY',
        keyCode: keyCode,
        keyName: keyName,
        key: e.key,
        number: keyCode - RemoteKeys.NUM_0  // 0-9
    });
}
```

## 🧪 Testing Remote Keys

### Browser Testing

Test with keyboard in Chrome:

```
Arrow Keys → ↑ ↓ ← →
Enter → Enter
Back → Custom (need to simulate keyCode 10009)
Numbers → 0-9
```

### Chrome DevTools Console

Simulate Samsung TV key press:

```javascript
// Simulate Back button
const event = new KeyboardEvent('keydown', {
    keyCode: 10009,
    which: 10009,
    bubbles: true,
    cancelable: true
});
document.dispatchEvent(event);

// Simulate Down arrow
const downEvent = new KeyboardEvent('keydown', {
    keyCode: 40,
    which: 40,
    key: 'ArrowDown',
    bubbles: true
});
document.dispatchEvent(downEvent);
```

### On Real TV

```bash
# Enable logs
sdb dlog | grep "Remote key"

# Watch for key presses
# Press buttons on Samsung TV remote
# Should see: "🎮 Remote key pressed: DOWN (40)"
```

## 📊 Key Press Logging

All key presses are logged for debugging:

```javascript
console.log('🎮 Remote key pressed:', keyName, '(' + keyCode + ')');
```

View logs:
- **Browser**: Chrome DevTools Console
- **TV**: `sdb dlog | grep "Remote"`

## 🛠️ Customization

### Add New Keys

To support additional keys:

1. **Add to RemoteKeys object** (main.js):
```javascript
const RemoteKeys = {
    // ... existing keys
    MY_CUSTOM_KEY: 12345  // Replace with actual keyCode
};
```

2. **Register with Tizen** (if needed):
```javascript
const remoteKeys = [
    // ... existing keys
    'MyCustomKey'  // Tizen key name
];
```

3. **Add handler in component**:
```typescript
case 12345:  // MY_CUSTOM_KEY
    handleCustomAction();
    break;
```

### Prevent Default Behavior

Some keys (like volume) might have system-level behavior. You can prevent it:

```javascript
// In main.js
if (keyCode === RemoteKeys.VOLUME_UP) {
    e.preventDefault();  // Prevents system volume change
    e.stopPropagation();
    
    // Handle custom volume action
    sendMessageToIframe({
        type: 'REMOTE_KEY',
        keyCode: keyCode,
        keyName: 'VOLUME_UP'
    });
}
```

## 🐛 Troubleshooting

### Keys Not Working

**Check registration:**
```javascript
// In main.js, verify log:
console.log(`✅ Registered ${registeredKeys} remote control keys`);
```

**Check Tizen API:**
```javascript
// In browser console:
console.log(window.tizen);  // Should not be undefined
console.log(window.tizen.tvinputdevice);  // Should exist
```

### Keys Not Reaching React App

**Check iframe communication:**
```javascript
// In App.tsx, should see:
console.log('🎮 Remote key from wrapper:', message.keyName);
```

**Check event dispatch:**
```typescript
// Add temporary logging:
document.addEventListener('keydown', (e) => {
    console.log('Dispatched keyCode:', e.keyCode);
});
```

### Back Button Not Working

**Check keyCode:**
```javascript
// Samsung TV Back button should be 10009
if (keyCode === 10009) {
    console.log('✅ Back button detected');
}
```

**Check navigation:**
```typescript
// In App.tsx, verify:
console.log('Current path:', window.location.pathname);
```

## 💡 Best Practices

1. **Always prevent default** for TV-specific keys
2. **Log key presses** during development
3. **Test on real TV** - emulator behaves differently
4. **Handle all navigation keys** - users expect them to work
5. **Provide visual feedback** - show which element is focused
6. **Test edge cases** - navigation at boundaries, rapid key presses
7. **Fallback gracefully** - app should work with mouse too

## 📚 References

- **Samsung Tizen API**: https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvinputdevice-api.html
- **Tizen Key Codes**: https://developer.samsung.com/smarttv/develop/guides/user-interaction/remote-control.html
- **useRemoteControl Hook**: `src/hooks/useRemoteControl.ts`
- **Remote Key Definitions**: `src/platform/remote.tizen.ts`

## ✅ Verification Checklist

- [ ] All navigation keys (↑ ↓ ← → Enter) work
- [ ] Back button navigates correctly
- [ ] Media keys control video playback
- [ ] Number keys work for input
- [ ] Color buttons trigger actions
- [ ] Keys are logged in console
- [ ] Tested on real Samsung TV
- [ ] No console errors
- [ ] Focus indicators visible
- [ ] Navigation is smooth and responsive

---

**Your Samsung TV remote is now fully integrated!** 🎮📺
