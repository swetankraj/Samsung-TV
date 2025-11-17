# Testing on Tizen Web Simulator

## 🎮 Simulator Limitations

The **Tizen Web Simulator** has limitations compared to real Samsung TV:

### ❌ What Doesn't Work in Simulator:
- `tizen.tvinputdevice` API (key registration)
- Media control keys (Play, Pause, Stop, etc.)
- Color buttons (Red, Green, Yellow, Blue)
- Device info APIs (`webapis.productinfo`)
- Some TV-specific features

### ✅ What DOES Work in Simulator:
- **Arrow keys** (↑ ↓ ← →)
- **Enter key**
- **Number keys** (0-9)
- **Escape key** (can simulate Back)
- Standard keyboard events
- iframe communication
- JavaScript logic and UI

## 🚀 How to Test in Simulator

### 1. Start React Dev Server

```bash
cd lionsgate-web
npm run dev

# Server will start on http://localhost:3001
# (or 3002 if 3001 is busy)
```

### 2. Update iframe URL (if needed)

If your server is on port 3002, update `lionsgate-tizen/index.html`:
```html
<iframe src="http://localhost:3002"></iframe>
```

### 3. Open in Tizen Web Simulator

**Option A: Via Tizen Studio**
1. Open Tizen Studio
2. File → Open → Select `lionsgate-tizen` folder
3. Right-click project → Run As → Tizen Web Simulator Application

**Option B: Via Browser**
1. Open Chrome/Edge
2. Navigate to: `file:///path/to/lionsgate-tizen/index.html`
3. Or use Live Server extension in VS Code

### 4. Test with Keyboard

Since the simulator doesn't support remote control API, use your keyboard:

| Keyboard Key | Simulates | Key Code |
|--------------|-----------|----------|
| ↑ Arrow Up | Remote Up | 38 |
| ↓ Arrow Down | Remote Down | 40 |
| ← Arrow Left | Remote Left | 37 |
| → Arrow Right | Remote Right | 39 |
| Enter | Remote OK/Enter | 13 |
| Escape | Remote Back | 27 |
| 0-9 | Number pad | 48-57 |

### 5. Check Console Logs

**Open DevTools Console and look for:**
```
🎬 Lionsgate Play TV - Samsung Tizen Edition
🔧 Initializing Tizen APIs...
⚠️ Tizen APIs not available - running in browser/simulator mode
📝 Setting up key handlers anyway for simulator testing...
🎮 Setting up remote key event handlers...
✅ Remote key event handlers registered
✅ Tizen initialization complete
```

**When you press arrow keys:**
```
🎮 Remote key pressed: DOWN (40)
🎮 Remote key pressed: UP (38)
🎮 Remote key pressed: ENTER (13)
```

## 🔧 Simulator-Specific Code

The code has been updated to work in simulator mode:

```javascript
function initializeTizen() {
    if (typeof tizen === 'undefined') {
        console.warn('⚠️ Tizen APIs not available - running in browser/simulator mode');
        console.log('📝 Setting up key handlers anyway for simulator testing...');
    } else {
        // Only run on real TV
        registerRemoteKeys();
        getDeviceInfo();
    }
    
    // This works in simulator too!
    setupRemoteKeyHandlers();
    setupLifecycleHandlers();
}
```

## 🧪 Testing Checklist for Simulator

- [ ] React dev server running (check http://localhost:3002)
- [ ] Open `index.html` in browser or Tizen Simulator
- [ ] See initialization logs in console
- [ ] Press arrow keys → See "🎮 Remote key pressed: ..."
- [ ] Press Enter → Navigation works
- [ ] Check React app console for "🎮 Remote key from wrapper"
- [ ] Test navigation in your app
- [ ] Test back navigation (Escape key)

## 📝 Manual Testing

### Test Arrow Key Navigation

```javascript
// Open browser console and run:
const testKey = (keyCode, name) => {
    const event = new KeyboardEvent('keydown', {
        keyCode: keyCode,
        which: keyCode,
        bubbles: true,
        cancelable: true
    });
    document.dispatchEvent(event);
    console.log(`Simulated ${name} (${keyCode})`);
};

// Test different keys
testKey(38, 'UP');
testKey(40, 'DOWN');
testKey(37, 'LEFT');
testKey(39, 'RIGHT');
testKey(13, 'ENTER');
```

### Test Back Button (Escape → Back)

Since Tizen Back button (10009) won't work in simulator, you can simulate it:

```javascript
// Simulate Samsung Back button
const event = new KeyboardEvent('keydown', {
    keyCode: 10009,
    which: 10009,
    bubbles: true,
    cancelable: true
});
document.dispatchEvent(event);
```

Or map Escape key to Back:

```javascript
// In main.js, add to setupRemoteKeyHandlers():
if (keyCode === 27) { // Escape key
    console.log('Escape key pressed - treating as Back button');
    // Treat as Back button
    sendMessageToIframe({
        type: 'REMOTE_KEY',
        keyCode: 10009, // Send Back keyCode
        keyName: 'BACK',
        key: e.key
    });
    sendMessageToIframe({
        type: 'BACK_BUTTON'
    });
    return;
}
```

## 🔄 Switching Between Simulator and Real TV

### For Simulator Testing:
```html
<!-- index.html -->
<iframe src="http://localhost:3002"></iframe>
```

### For Real TV Testing:
```html
<!-- index.html -->
<iframe src="http://YOUR_COMPUTER_IP:3002"></iframe>
<!-- Example: http://192.168.1.100:3002 -->
```

## ⚠️ Important Notes

1. **Simulator is NOT a replacement for real TV testing**
   - Media keys won't work
   - Color buttons won't work
   - TV-specific APIs won't work
   - Performance may differ

2. **Use Simulator for:**
   - UI/UX testing
   - Navigation flow testing
   - Logic testing
   - Rapid iteration during development

3. **Always test on real Samsung TV before deployment!**

## 🚀 Next Steps After Simulator Testing

Once your app works in simulator:

1. **Test on Tizen Emulator** (closer to real TV):
   ```bash
   emulator-manager start T-samsung-6.0-x86
   tizen install -n YourApp.wgt -t emulator-26101
   ```

2. **Test on Real Samsung TV**:
   ```bash
   sdb connect YOUR_TV_IP
   tizen install -n YourApp.wgt -t YOUR_TV_IP
   sdb dlog | grep "Remote"
   ```

## 💡 Pro Tips

1. **Use Chrome DevTools** for debugging in simulator
2. **Test all navigation flows** with keyboard
3. **Check both wrapper and React consoles** for logs
4. **Verify iframe loads correctly** before testing keys
5. **Use React DevTools** to inspect component state
6. **Test with network throttling** to simulate TV performance

## 🔗 Related Files

- `REMOTE_NAVIGATION.md` - Complete navigation guide
- `REMOTE_TROUBLESHOOTING.md` - Debugging guide
- `QUICK_REFERENCE.md` - Command reference

---

**Remember:** Simulator is great for development, but **always test on real Samsung TV** before final deployment! 📺
