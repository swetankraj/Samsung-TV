# Samsung Tizen Setup - Complete Summary

## ✅ What Was Created

A complete Samsung Tizen TV app structure has been set up in the `lionsgate-tizen/` folder.

### 📁 Project Structure

```
lionsgate-tizen/
├── config.xml                 # Tizen app manifest
├── index.html                 # Entry point with iframe wrapper
├── .gitignore                 # Git ignore file
├── README.md                  # Main documentation
├── SETUP_GUIDE.md            # Detailed setup instructions
├── QUICK_REFERENCE.md        # Quick command reference
├── js/
│   └── main.js               # Tizen SDK integration & remote control
├── css/
│   └── style.css             # Loading screen styles
└── icons/
    ├── README.md             # Icon requirements
    └── icon.png.svg          # Placeholder icon (SVG template)
```

### 🔄 React App Updates

Modified files in `lionsgate-web/` to support both LG webOS and Samsung Tizen:

1. **src/App.tsx**
   - Added platform detection (Tizen vs LG webOS)
   - Added message handler for Tizen wrapper communication
   - Updated analytics to track platform correctly
   - Added back button handling via postMessage

2. **src/types/analytics.ts**
   - Updated platform type to include 'Samsung Tizen'

3. **src/utils/constants.ts**
   - Added automatic platform detection
   - API header `client-type` now dynamically set:
     - `samsung-tizen` for Samsung TVs
     - `lg-webos` for LG TVs

4. **src/platform/remote.tizen.ts** (NEW)
   - Samsung Tizen remote control key codes
   - Includes Tizen-specific keys (BACK: 10009, etc.)

5. **package.json**
   - Added `build:tizen` script

6. **.env.tizen.example** (NEW)
   - Template for Tizen environment variables

---

## 🎯 How It Works

### Architecture

```
┌─────────────────────────────────────┐
│   Samsung Tizen TV (Smart TV)       │
│                                      │
│  ┌────────────────────────────────┐ │
│  │  Tizen Wrapper (.wgt package)  │ │
│  │  - config.xml                   │ │
│  │  - index.html                   │ │
│  │  - main.js (Tizen SDK)         │ │
│  │                                 │ │
│  │  ┌──────────────────────────┐  │ │
│  │  │   <iframe>               │  │ │
│  │  │   React App              │  │ │
│  │  │   (localhost:3001)       │  │ │
│  │  │   or production URL      │  │ │
│  │  └──────────────────────────┘  │ │
│  └────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### Development Flow

1. **React app runs** on `http://localhost:3001` (Vite dev server)
2. **Tizen wrapper** loads React app via iframe
3. **main.js** handles:
   - Tizen SDK initialization
   - Remote control key registration
   - Device info extraction
   - Communication with React app via postMessage
4. **React app** auto-detects platform and adjusts behavior

### Communication Flow

```
Tizen Wrapper (main.js)  ←→  React App (App.tsx)
     postMessage              addEventListener

Messages sent:
→ DEVICE_INFO      (Tizen → React)
→ BACK_BUTTON      (Tizen → React)
→ APP_HIDDEN       (Tizen → React)
→ REQUEST_DEVICE_INFO (React → Tizen)
→ EXIT_APP         (React → Tizen)
```

---

## ⚠️ IMPORTANT: What You Need to Do

### 1. Update config.xml (CRITICAL)

**File:** `lionsgate-tizen/config.xml`  
**Lines:** 10-11

Replace:
```xml
<tizen:application id="abc123456.lionsgateplay" 
                   package="abc123456" />
```

With your actual Samsung Developer App ID from:
https://seller.samsungapps.com/

### 2. Create App Icon

**File:** `lionsgate-tizen/icons/icon.png`  
**Required:** 512x512 pixels, PNG format

See `lionsgate-tizen/icons/README.md` for details.

### 3. Install Tizen Studio

Download and install from:
https://developer.tizen.org/development/tizen-studio/download

See `lionsgate-tizen/SETUP_GUIDE.md` for detailed instructions.

### 4. Create Certificates

Use Tizen Studio Certificate Manager or CLI:
```bash
tizen certificate -a LionsgatePlayAuthor -p YOUR_PASSWORD ...
```

See `SETUP_GUIDE.md` section on "Create Certificates"

### 5. Update Environment Variables

**File:** `lionsgate-web/.env.tizen`

Copy from `.env.tizen.example` and update:
- `VITE_CLEVERTAP_PASSCODE` - Get actual value from CleverTap dashboard
- `VITE_DEV_MODE=false` - For production builds

---

## 🚀 Quick Start Guide

### Step 1: Start React Development Server

```bash
cd lionsgate-web
npm run dev
```

Server starts at `http://localhost:3001`

### Step 2: Test in Browser

Open `http://localhost:3001` and verify app loads correctly.

### Step 3: Package Tizen App

```bash
cd lionsgate-tizen

# After setting up certificates (see SETUP_GUIDE.md)
tizen package -t wgt -s YourCertificateProfile
```

Creates `LionsgatePlayTV.wgt`

### Step 4: Install on Samsung TV

**Enable Developer Mode on TV:**
1. Go to Apps
2. Press 1-2-3-4-5 on remote
3. Turn on Developer Mode
4. Enter your computer's IP address
5. Restart TV

**Install app:**
```bash
# Connect to TV
sdb connect YOUR_TV_IP

# Install
tizen install -n LionsgatePlayTV.wgt -t YOUR_TV_IP

# Run
tizen run -p YOUR_APP_ID.lionsgateplay -t YOUR_TV_IP
```

### Step 5: Debug

```bash
# View logs
sdb dlog | grep "Lionsgate"

# Chrome DevTools
open chrome://inspect
```

---

## 📚 Documentation Files

1. **README.md** - Main documentation with overview and quick start
2. **SETUP_GUIDE.md** - Complete step-by-step setup instructions
3. **QUICK_REFERENCE.md** - Command cheat sheet and quick fixes

---

## 🎮 Platform Detection

Your React app now automatically detects the platform:

```typescript
// Automatic detection in constants.ts
const isTizen = navigator.userAgent.includes('Tizen');

// API headers automatically set
CLIENT_TYPE: isTizen ? 'samsung-tizen' : 'lg-webos'

// Analytics platform tracking
platform: isTizen ? 'Samsung Tizen' : 'LG webOS'
```

---

## 🔑 Key Differences: LG webOS vs Samsung Tizen

| Feature | LG webOS | Samsung Tizen |
|---------|----------|---------------|
| **SDK** | webOSTV.js | webapis.js |
| **Config** | appinfo.json | config.xml |
| **Package** | .ipk | .wgt |
| **CLI** | ares-* | tizen |
| **Back Key** | 461 | 10009 |
| **Platform ID** | lg-webos | samsung-tizen |

---

## ✅ What's Already Configured

- ✅ Tizen project structure created
- ✅ Iframe wrapper with loading screen
- ✅ Remote control key registration
- ✅ Platform auto-detection in React app
- ✅ API headers dynamically set based on platform
- ✅ Analytics platform tracking
- ✅ Message communication between wrapper and React
- ✅ Back button handling
- ✅ Device info extraction
- ✅ Build scripts configured
- ✅ Development mode enabled
- ✅ Documentation complete

---

## 🔧 Configuration Placeholders

These need to be replaced before production:

### config.xml
- `abc123456` → Your Samsung Developer Account ID
- `abc123456.lionsgateplay` → Your full App ID

### index.html
- `http://localhost:3001` → Your production URL (for production build)

### icons/icon.png
- Placeholder SVG → Actual 512x512 PNG icon

### .env.tizen
- `YOUR_PASSCODE_HERE` → Actual CleverTap passcode
- `VITE_DEV_MODE=true` → Set to `false` for production

---

## 🐛 Common Issues & Solutions

### "App failed to load in iframe"
**Solution:** Make sure React dev server is running:
```bash
cd lionsgate-web && npm run dev
```

### "Cannot connect to TV"
**Solution:** 
- Check same WiFi network
- Enable Developer Mode on TV (press 12345 in Apps)
- Check firewall settings

### "Certificate error when packaging"
**Solution:**
```bash
# List available certificates
tizen security-profiles list

# Set active profile
tizen cli-config "profiles.active=YourProfile"
```

### "Remote control not working"
**Solution:** Check if Tizen APIs loaded:
```javascript
console.log(window.tizen); // Should not be undefined
console.log(window.webapis); // Should not be undefined
```

---

## 🎯 Next Steps

1. **Setup Tizen Studio** (see SETUP_GUIDE.md)
2. **Get Samsung Developer Account** (https://developer.samsung.com/)
3. **Update config.xml** with your App ID
4. **Create app icon** (512x512 PNG)
5. **Create certificates** (via Tizen Studio)
6. **Test on emulator** (optional but recommended)
7. **Test on real Samsung TV** (required)
8. **Submit to Samsung App Store** (when ready)

---

## 📞 Resources

- **Samsung Developer Portal:** https://developer.samsung.com/smarttv
- **Tizen Studio:** https://developer.tizen.org/
- **Samsung Seller Office:** https://seller.samsungapps.com/
- **API Documentation:** https://developer.samsung.com/smarttv/develop/api-references/

---

## 💡 Pro Tips

1. Always test on **real Samsung TV** - emulator behaves differently
2. Use **Chrome DevTools** (`chrome://inspect`) for debugging
3. Keep **certificates secure** - never commit .p12 files to git
4. Monitor **logs actively** - `sdb dlog` shows all errors
5. Test **all remote control keys** - especially BACK (10009)
6. Check **iframe loads properly** - browser console shows errors
7. Verify **network connectivity** - TV and dev machine same WiFi

---

## 📝 Summary

You now have a complete Samsung Tizen TV app setup that:
- ✅ Works with your existing React codebase
- ✅ Automatically detects platform (LG vs Samsung)
- ✅ Handles remote control input
- ✅ Communicates between Tizen wrapper and React app
- ✅ Uses iframe wrapper for easy development
- ✅ Is ready for packaging and deployment

**Total files created:** 11 new files + 4 modified files

**Estimated setup time:** 2-3 hours (including Tizen Studio installation and certificate setup)

**Ready for:** Development and testing

**Before production:** Update placeholders (App ID, icon, certificates, environment variables)

---

Good luck with your Samsung Tizen app deployment! 🚀📺
