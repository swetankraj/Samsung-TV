# Samsung TV Remote Keys Troubleshooting Guide

## 🐛 Issue: Remote Keys Not Working

This guide will help you diagnose and fix remote control issues on Samsung Tizen TV.

## ✅ Quick Fixes Applied

The following fixes have been implemented in `main.js`:

1. **Proper initialization order** - Remote key handlers are now set up during Tizen initialization
2. **Removed duplicate code** - Cleaned up duplicate event handlers
3. **Added setup function** - `setupRemoteKeyHandlers()` is called explicitly
4. **Better logging** - Each step is logged for debugging

## 🔍 Debugging Steps

### Step 1: Check if Tizen APIs are loaded

**Test in Browser Console:**
```javascript
// Should not be undefined
console.log(window.tizen);

// Should exist
console.log(window.tizen.tvinputdevice);

// Should show device info
console.log(window.webapis);
console.log(window.webapis.productinfo);
```

**Expected Output:**
```
✅ Object { ... }  // tizen
✅ Object { ... }  // tvinputdevice
✅ Object { ... }  // webapis
```

**If undefined:**
- You're running in browser mode (not on actual TV)
- Tizen wrapper script ($WEBAPIS/webapis/webapis.js) not loaded
- Check `index.html` includes the webapis script

### Step 2: Check Key Registration

**Look for these logs:**
```
🎮 Registering remote control keys...
✅ Registered X remote control keys
```

**If you see:**
```
⚠️ TV Input Device API not available
```

**Solution:**
- Make sure you're testing on actual Samsung TV or Tizen emulator
- Browser testing won't work for media/color keys
- Arrow keys should work in browser though

### Step 3: Check Event Handler Setup

**Look for this log:**
```
🎮 Setting up remote key event handlers...
✅ Remote key event handlers registered
```

**If missing:**
- `setupRemoteKeyHandlers()` not being called
- Check `initializeTizen()` function
- Make sure no errors in console

### Step 4: Test Key Presses

**Press any button on Samsung remote**

**Expected logs:**
```
🎮 Remote key pressed: DOWN (40)
```

**If no logs:**
- Event handler not registered
- Key not recognized (check key code in RemoteKeys object)
- JavaScript errors preventing handler execution

**If you see logs but keys don't work in app:**
- Check iframe communication
- Look for "🎮 Remote key from wrapper:" in React app console
- Verify `sendMessageToIframe()` is working

### Step 5: Check iframe Communication

**In React app console, look for:**
```
📱 Received device info from Tizen wrapper: {...}
🎮 Remote key from wrapper: DOWN (40)
```

**If missing:**
- Iframe not receiving messages
- Check `window.addEventListener('message', ...)` in App.tsx
- Verify postMessage is being sent

**Test manually:**
```javascript
// In Tizen wrapper (main.js context)
window.LionsgateTV.sendToIframe({
    type: 'REMOTE_KEY',
    keyCode: 40,
    keyName: 'DOWN',
    key: 'ArrowDown'
});
```

## 🔧 Common Issues & Solutions

### Issue: Arrow keys work, but media keys don't

**Cause:** Media keys need to be registered with `tizen.tvinputdevice.registerKey()`

**Solution:**
- Check `registerRemoteKeys()` function is being called
- Verify keys are in the registration list
- Some keys might not be available on your TV model

**Test:**
```javascript
// Check which keys are registered
console.log('Tizen APIs:', typeof tizen !== 'undefined');
console.log('TV Input Device:', typeof tizen?.tvinputdevice !== 'undefined');
```

### Issue: Keys work in wrapper but not in React app

**Cause:** postMessage not reaching iframe or not being dispatched

**Check in App.tsx:**
```typescript
window.addEventListener('message', (event) => {
    console.log('Message received:', event.data);
});
```

**Verify event dispatch:**
```typescript
case 'REMOTE_KEY': {
    console.log('Dispatching key event:', message.keyCode);
    const keyEvent = new KeyboardEvent('keydown', {...});
    document.dispatchEvent(keyEvent);
    console.log('Event dispatched');
    break;
}
```

### Issue: Back button doesn't work

**Cause:** Back button (10009) needs special handling

**Verify:**
1. Check keyCode is 10009 on Samsung TV (not 461 like LG)
2. Verify BACK_BUTTON message is sent
3. Check App.tsx handles BACK_BUTTON message
4. Test navigation logic

**Debug:**
```javascript
// In main.js
if (keyCode === 10009) {
    console.log('✅ Back button detected correctly');
}
```

### Issue: Color buttons don't work

**Cause:** Color buttons need registration

**Check registration list in `registerRemoteKeys()`:**
```javascript
const remoteKeys = [
    'ColorF0Red',    // Red button
    'ColorF1Green',  // Green button
    'ColorF2Yellow', // Yellow button
    'ColorF3Blue',   // Blue button
    // ...
];
```

**Verify key codes:**
- Red: 403
- Green: 404
- Yellow: 405
- Blue: 406

### Issue: Number keys don't work

**Solution:** Number keys (0-9) usually work without registration

**Check key codes:**
```javascript
// Should be 48-57
if (keyCode >= 48 && keyCode <= 57) {
    console.log('Number key:', keyCode - 48);
}
```

## 📊 Diagnostic Commands

### Enable Verbose Logging

**In browser console:**
```javascript
// Log all keydown events
document.addEventListener('keydown', (e) => {
    console.log('Raw keydown:', {
        keyCode: e.keyCode,
        key: e.key,
        which: e.which,
        code: e.code
    });
}, true);
```

### Check Registered Event Listeners

```javascript
// Get all event listeners on document
getEventListeners(document);
getEventListeners(window);
```

### Test Key Registration

```javascript
// Try to register a key manually
try {
    tizen.tvinputdevice.registerKey('MediaPlay');
    console.log('✅ MediaPlay registered');
} catch (e) {
    console.error('❌ Registration failed:', e);
}
```

### Check Supported Keys

```javascript
// Get list of supported keys (Samsung specific)
if (tizen?.tvinputdevice) {
    const supportedKeys = tizen.tvinputdevice.getSupportedKeys();
    console.log('Supported keys:', supportedKeys);
}
```

## 🎯 Testing Checklist

Run through this checklist to verify everything works:

- [ ] Tizen APIs loaded (check console for initialization logs)
- [ ] Remote keys registered (✅ Registered X remote control keys)
- [ ] Event handlers set up (✅ Remote key event handlers registered)
- [ ] Arrow keys work (UP, DOWN, LEFT, RIGHT)
- [ ] Enter key works
- [ ] Back button works (10009)
- [ ] Media keys work (Play, Pause, Stop)
- [ ] Color buttons work (if your app uses them)
- [ ] Number keys work (0-9)
- [ ] Keys are logged in console (🎮 Remote key pressed: ...)
- [ ] Messages reach iframe (📱 Received... in React console)
- [ ] Events dispatched to React app (🎮 Remote key from wrapper:...)
- [ ] Your components respond to keys

## 🚀 Testing on Different Environments

### Browser Testing (Limited)

**What works:**
- Arrow keys (38, 40, 37, 39)
- Enter (13)
- Number keys (48-57)

**What doesn't work:**
- Media keys (need Tizen API)
- Color buttons (need registration)
- Back button (10009 only on TV)

**How to test:**
```javascript
// Simulate a TV key press
const event = new KeyboardEvent('keydown', {
    keyCode: 40,  // Down arrow
    which: 40,
    bubbles: true
});
document.dispatchEvent(event);
```

### Tizen Emulator

**What works:**
- All arrow and navigation keys
- Most media keys
- Color buttons (if registered)
- Back button

**How to test:**
1. Start emulator: `emulator-manager start T-samsung-6.0-x86`
2. Install app: `tizen install -n YourApp.wgt`
3. Check logs: `sdb dlog | grep "Remote"`

### Real Samsung TV

**What works:**
- Everything should work

**How to test:**
1. Enable Developer Mode (press 12345 in Apps)
2. Connect: `sdb connect YOUR_TV_IP`
3. Install: `tizen install -n YourApp.wgt -t YOUR_TV_IP`
4. Watch logs: `sdb dlog | grep -E "Remote|Lionsgate"`

## 📝 Log Examples

### Successful Initialization

```
🎬 Lionsgate Play TV - Samsung Tizen Edition
Initializing app...
🔧 Initializing Tizen APIs...
🎮 Registering remote control keys...
✅ Registered 15 remote control keys
🎮 Setting up remote key event handlers...
✅ Remote key event handlers registered
📱 Getting device information...
📺 Samsung TV Model: UE55XXXX
🔧 Firmware: T-XXXXXXX
🆔 Device UID: XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
📐 Resolution: 1920x1080
🔄 Setting up lifecycle handlers...
✅ Tizen initialization complete
✅ App loaded successfully
```

### Key Press Logs

```
🎮 Remote key pressed: DOWN (40)
🎮 Remote key pressed: ENTER (13)
🎮 Remote key pressed: BACK (10009)
⬅️ Back button - sending to iframe
```

### React App Logs

```
📱 Received device info from Tizen wrapper: {model: "UE55XXXX", ...}
🎮 Remote key from wrapper: DOWN (40)
🎮 Remote key from wrapper: ENTER (13)
⬅️ Back button pressed from wrapper
```

## 🔗 Additional Resources

- **REMOTE_NAVIGATION.md** - Complete navigation guide
- **QUICK_REFERENCE.md** - Quick command reference
- **Samsung Tizen API Docs**: https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvinputdevice-api.html

## 💡 Pro Tips

1. **Always check console first** - Logs tell you exactly what's happening
2. **Test incrementally** - Start with arrow keys, then media keys, then others
3. **Use real TV for final testing** - Emulator might not match real behavior
4. **Enable verbose logging** - Add more console.log statements if needed
5. **Check iframe context** - Make sure you're looking at the right console (wrapper vs React)

---

**If keys still don't work after following this guide, check:**
1. Is the app actually running in Tizen wrapper? (not standalone browser)
2. Are there any JavaScript errors in console?
3. Is the iframe loaded correctly?
4. Is the React app receiving the dev server connection?

Need more help? Check the console logs and look for errors!
