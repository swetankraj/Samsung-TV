# Samsung Tizen - Quick Reference

## 🚀 Quick Start Commands

```bash
# 1. Start React dev server
cd lionsgate-web && npm run dev

# 2. Package Tizen app
cd ../lionsgate-tizen && tizen package -t wgt -s LionsgatePlay

# 3. Install on TV
tizen install -n LionsgatePlayTV.wgt -t YOUR_TV_IP

# 4. Run app
tizen run -p YOUR_APP_ID.lionsgateplay -t YOUR_TV_IP

# 5. View logs
sdb dlog | grep "Lionsgate"
```

## 📝 Important Files to Modify

### BEFORE DEPLOYMENT - UPDATE THESE:

1. **lionsgate-tizen/config.xml** (Line 10-11)
   ```xml
   <tizen:application id="YOUR_APP_ID.lionsgateplay" 
                      package="YOUR_APP_ID" />
   ```

2. **lionsgate-tizen/index.html** (Line 19)
   ```html
   <iframe src="http://localhost:3001">  <!-- DEV -->
   <iframe src="https://your-url.com">   <!-- PROD -->
   ```

3. **lionsgate-tizen/icons/icon.png**
   - Create 512x512 PNG icon

4. **lionsgate-web/.env.tizen**
   ```
   VITE_CLEVERTAP_PASSCODE=YOUR_ACTUAL_PASSCODE
   VITE_DEV_MODE=false
   ```

## 🔑 Samsung TV Remote Key Codes

```javascript
BACK: 10009         // Most important!
ENTER: 13
ARROW_UP: 38
ARROW_DOWN: 40
ARROW_LEFT: 37
ARROW_RIGHT: 39
HOME: 10182
PLAY: 415
PAUSE: 19
```

## 🐛 Debug Commands

```bash
# Connect to TV
sdb connect YOUR_TV_IP

# Check connection
sdb devices

# View all logs
sdb dlog *:D

# Filter logs
sdb dlog | grep "YOUR_TAG"

# Uninstall app
tizen uninstall -p YOUR_APP_ID.lionsgateplay -t YOUR_TV_IP

# List installed apps
sdb shell 0 vd_applist
```

## 📦 Package & Deploy

```bash
# Clean build
rm -f *.wgt

# Package
tizen package -t wgt -s LionsgatePlay

# Verify package contents
unzip -l LionsgatePlayTV.wgt

# Install on emulator
tizen install -n LionsgatePlayTV.wgt -t T-samsung-6.0-x86

# Install on TV
tizen install -n LionsgatePlayTV.wgt -t YOUR_TV_IP
```

## 🔧 Common Fixes

**App won't load?**
```bash
# Check React dev server
curl http://localhost:3001

# Check from TV (replace with your computer IP)
curl http://192.168.1.100:3001
```

**Can't connect to TV?**
```bash
# 1. Enable Developer Mode on TV (press 12345 in Apps)
# 2. Enter your computer IP
# 3. Restart TV
# 4. Try connecting again
sdb connect YOUR_TV_IP
```

**Certificate issues?**
```bash
# List profiles
tizen security-profiles list

# Set active profile
tizen cli-config "profiles.active=LionsgatePlay"
```

## 📊 Platform Detection

```typescript
// In your React app
const isTizen = navigator.userAgent.includes('Tizen');
const platform = isTizen ? 'Samsung Tizen' : 'LG webOS';

// API headers auto-detect (already configured)
CLIENT_TYPE: isTizen ? 'samsung-tizen' : 'lg-webos'
```

## 🌐 URLs

- **Samsung Developer**: https://developer.samsung.com/
- **Seller Office**: https://seller.samsungapps.com/
- **Tizen Studio**: https://developer.tizen.org/development/tizen-studio/download
- **API Docs**: https://developer.samsung.com/smarttv/develop/api-references/

## ✅ Pre-Launch Checklist

- [ ] config.xml has correct App ID
- [ ] Icon created and added (512x512)
- [ ] iframe src points to production URL
- [ ] .env.tizen has production values
- [ ] Dev mode disabled
- [ ] Tested on actual Samsung TV
- [ ] Certificate is production-ready
- [ ] All placeholder values replaced

## 💡 Pro Tips

1. **Always test on real TV** - emulator behaves differently
2. **Use Chrome DevTools** - `chrome://inspect` for debugging
3. **Check network connectivity** - TV and dev machine on same WiFi
4. **Keep certificates secure** - never commit .p12 files
5. **Monitor logs actively** - `sdb dlog` shows all errors
6. **Test all remote keys** - especially BACK button (10009)
7. **Verify iframe loads** - check browser console for errors

---

Need detailed help? See `SETUP_GUIDE.md` or `README.md`
