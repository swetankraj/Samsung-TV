# Lionsgate Play TV - Samsung Tizen

Samsung Tizen OS adaptation of the Lionsgate Play TV app.

## 📁 Project Structure

```
lionsgate-tizen/
├── config.xml          # Tizen app manifest (IMPORTANT!)
├── index.html          # Entry point with iframe wrapper
├── js/
│   └── main.js        # Tizen SDK integration
├── css/
│   └── style.css      # Loading screen styles
├── icons/
│   └── icon.png       # App icon (TODO: Add actual icon)
└── README.md          # This file
```

## 🚀 Quick Start

### Prerequisites

1. **Install Tizen Studio**
   - Download from: https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html
   - Install TV Extensions
   - Install Certificate Manager
   - Install Emulator Manager (optional)

2. **Create Samsung Developer Account**
   - Register at: https://developer.samsung.com/
   - Create a Samsung TV App
   - Get your App ID

3. **Install Tizen CLI Tools**
   ```bash
   # Add to PATH (macOS example):
   export PATH=$PATH:~/tizen-studio/tools/ide/bin
   export PATH=$PATH:~/tizen-studio/tools
   ```

### Setup Steps

#### 1. Update config.xml with your App ID

**IMPORTANT:** Replace placeholder values in `config.xml`:

```xml
<!-- Line 10-11: Replace with your Samsung Developer Account App ID -->
<tizen:application id="abc123456.lionsgateplay" 
                   package="abc123456" 
                   required_version="6.0"/>
```

Format: `{your_developer_id}.lionsgateplay` where `{your_developer_id}` is from Samsung Developer Portal.

#### 2. Create App Icons

**Required:** Create `icons/icon.png` (512x512 pixels)
- Use PNG format with transparency
- Brand colors: #dcec18 (yellow), #000000 (black)
- See `icons/README.md` for details

#### 3. Start the React Development Server

```bash
# In the lionsgate-web directory
cd ../lionsgate-web
npm run dev
```

This starts the React app at `http://localhost:3001`

#### 4. Create Tizen Certificate (First Time Only)

```bash
# Create author certificate
tizen certificate -a MyTizenCert -p password1234 -c US -ct Cupertino -o LionsgatePlay -n "Your Name" -e your@email.com

# Create distributor certificate (for store submission)
tizen certificate -a MyTizenCert -p password1234 -d

# Create security profile
tizen security-profiles add -n MyProfile -a /path/to/author.p12 -p password1234
```

Or use Tizen Studio GUI: Tools > Certificate Manager

#### 5. Package the Tizen App

```bash
# Navigate to tizen project
cd lionsgate-tizen

# Package the app (creates .wgt file)
tizen package -t wgt -s MyProfile

# Output: LionsgatePlayTV.wgt
```

#### 6. Install on Samsung TV

**Option A: Using Emulator**
```bash
# List available emulators
tizen list emulator-instances

# Start emulator
emulator-manager start T-samsung-6.0-x86

# Install app
tizen install -n LionsgatePlayTV.wgt -t T-samsung-6.0-x86

# Run app
tizen run -p abc123456.lionsgateplay -t T-samsung-6.0-x86
```

**Option B: Using Real Samsung TV**
```bash
# Enable Developer Mode on TV:
# 1. Go to Apps
# 2. Press 1-2-3-4-5 on remote
# 3. Turn on Developer Mode
# 4. Enter your computer's IP address

# Connect to TV
tizen connect YOUR_TV_IP

# Confirm connection
sdb connect YOUR_TV_IP
sdb devices

# Install app
tizen install -n LionsgatePlayTV.wgt -t YOUR_TV_IP

# Run app
tizen run -p abc123456.lionsgateplay -t YOUR_TV_IP
```

## 🔧 Development Workflow

### Standard Development Flow

1. **Make changes in React app** (`lionsgate-web/`)
2. **React dev server auto-reloads** (hot reload enabled)
3. **Tizen wrapper loads React app via iframe** from `http://localhost:3001`
4. **Test on TV/Emulator** - refresh app to see changes

### Switching Between Development and Production

**Development Mode (Current Setup):**
- `index.html` iframe points to: `http://localhost:3001`
- Allows hot reload and fast iteration

**Production Mode:**
- Change iframe src in `index.html` to your deployed URL:
  ```html
  <iframe src="https://your-deployed-url.com"></iframe>
  ```
- Or include built React app files directly in the Tizen package

## 📝 Configuration Files Needing Updates

### Before Production Deployment

1. **config.xml** (REQUIRED)
   - [ ] Update `tizen:application id` with your Samsung App ID
   - [ ] Update `package` attribute with your developer ID
   - [ ] Add proper app icon

2. **index.html**
   - [ ] Change iframe src from `http://localhost:3001` to production URL
   - [ ] Or embed built React app files

3. **icons/icon.png**
   - [ ] Replace placeholder with actual 512x512 icon

4. **lionsgate-web/.env.tizen**
   - [ ] Update CleverTap credentials
   - [ ] Verify API endpoints
   - [ ] Set `VITE_DEV_MODE=false` for production

## 🎮 Remote Control

The app automatically handles Samsung TV remote control keys:

- **Arrow Keys**: Navigation (Up/Down/Left/Right)
- **Enter/OK**: Select
- **Back (10009)**: Go back or exit app
- **Play/Pause**: Media controls
- **Color Buttons**: Red/Green/Yellow/Blue (if used)
- **Number Keys**: 0-9

Key codes are defined in `lionsgate-web/src/platform/remote.tizen.ts`

## 🐛 Debugging

### View Logs

**On Emulator:**
```bash
# View real-time logs
sdb dlog *:D

# Filter for your app
sdb dlog | grep "Lionsgate"
```

**On Real TV:**
```bash
# Connect via SDB first
sdb connect YOUR_TV_IP

# View logs
sdb dlog *:D
```

**Web Inspector:**
```bash
# Open Chrome DevTools for TV app
chrome://inspect

# Or use Tizen Studio debugger
tizen debug -t YOUR_TV_IP
```

### Common Issues

**Issue: "App failed to load"**
- ✅ Check React dev server is running (`npm run dev`)
- ✅ Verify iframe src URL in `index.html`
- ✅ Check TV can reach your computer (same network)
- ✅ Check firewall isn't blocking port 3001

**Issue: "Cannot install app"**
- ✅ Verify certificate is set up correctly
- ✅ Check App ID in config.xml matches Samsung Developer Portal
- ✅ Ensure Developer Mode is enabled on TV

**Issue: "Remote control not working"**
- ✅ Check `main.js` key registration
- ✅ Verify Tizen APIs are loading (`window.tizen` exists)
- ✅ Check browser console for errors

## 📦 Deployment Checklist

- [ ] Update config.xml with production App ID
- [ ] Create and add proper app icons (512x512)
- [ ] Change iframe src to production URL or embed built files
- [ ] Update .env.tizen with production values
- [ ] Disable dev mode in devMode.ts
- [ ] Test on actual Samsung TV
- [ ] Package with production certificate
- [ ] Submit to Samsung TV App Store

## 🔗 Useful Links

- [Samsung TV Developer Portal](https://developer.samsung.com/smarttv)
- [Tizen Studio Download](https://developer.tizen.org/development/tizen-studio/download)
- [Samsung TV API Documentation](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references.html)
- [Tizen Web App Guide](https://developer.tizen.org/development/guides/web-application)
- [Samsung TV App Submission Guide](https://developer.samsung.com/smarttv/develop/distribute/seller-office-guide.html)

## 📞 Support

For issues specific to:
- **React App**: See `lionsgate-web/README.md`
- **Tizen Integration**: Check Samsung Developer Forums
- **App Store Submission**: Samsung Seller Office Support

## 🎯 Current Status

✅ **Completed:**
- Tizen project structure created
- Iframe wrapper implemented
- Remote control key registration
- Platform detection in React app
- Build scripts configured

⚠️ **TODO:**
- Replace placeholder App ID in config.xml
- Add actual app icons (512x512 PNG)
- Create Tizen certificates
- Test on Samsung TV or emulator
- Submit to Samsung App Store

## 📄 License

Copyright © 2025 Lionsgate Play. All rights reserved.
