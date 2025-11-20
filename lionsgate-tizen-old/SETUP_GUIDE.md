# Samsung Tizen Setup Guide

Complete guide to set up and deploy your Lionsgate Play app for Samsung Tizen OS.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Development](#development)
5. [Testing](#testing)
6. [Packaging & Deployment](#packaging--deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

- **macOS/Linux/Windows** with admin privileges
- **Node.js** 18+ and npm (already installed)
- **Tizen Studio** (download link below)
- **Samsung Developer Account** (free registration)

### Download & Install Tizen Studio

1. **Download Tizen Studio**
   - Visit: https://developer.tizen.org/development/tizen-studio/download
   - Download the installer for your OS
   - Choose "Tizen Studio with IDE" (recommended) or CLI only

2. **Install Tizen Studio**
   ```bash
   # macOS example
   cd ~/Downloads
   ./web-ide_Tizen_Studio_X.X_macos-64.bin
   
   # Follow the installation wizard
   # Install location: ~/tizen-studio (default)
   ```

3. **Launch Package Manager**
   ```bash
   ~/tizen-studio/package-manager/package-manager-cli.bin
   
   # Or use GUI:
   open ~/tizen-studio/package-manager/package-manager.app
   ```

4. **Install TV Extensions**
   - Select "Main SDK" > "Tizen SDK Tools"
   - Select "Extension SDK" > "TV Extensions-6.0" (or latest)
   - Select "Extension SDK" > "Samsung Certificate Extension"
   - Click "Install"

5. **Add to PATH** (macOS/Linux)
   ```bash
   # Add to ~/.zshrc or ~/.bash_profile
   export PATH=$PATH:~/tizen-studio/tools/ide/bin
   export PATH=$PATH:~/tizen-studio/tools
   
   # Reload shell
   source ~/.zshrc
   
   # Verify installation
   tizen version
   sdb version
   ```

---

## Configuration

### 1. Get Your Samsung Developer App ID

1. **Register Samsung Developer Account**
   - Go to: https://developer.samsung.com/
   - Click "Register" > "Individual" or "Company"
   - Complete registration process

2. **Create New TV App**
   - Login to Samsung Seller Office: https://seller.samsungapps.com/
   - Click "Add New Application" > "Smart TV"
   - Fill in app details
   - **Note your App ID** (format: `abc123456`)

3. **Update config.xml**
   ```bash
   cd lionsgate-tizen
   nano config.xml
   
   # Replace lines 10-11:
   <tizen:application id="YOUR_ID.lionsgateplay" 
                      package="YOUR_ID" 
                      required_version="6.0"/>
   ```

### 2. Create Certificates

**Option A: Using Tizen Studio GUI (Recommended)**

1. Open Tizen Studio
2. Tools > Certificate Manager
3. Click "+" to create new profile
4. Select "Samsung" > "TV"
5. Create Author Certificate:
   - Name: `LionsgatePlayAuthor`
   - Password: (your secure password)
   - Country: Your country
   - Organization: Lionsgate Play
6. Create Distributor Certificate:
   - Use Samsung's default or create custom
7. Save profile as: `LionsgatePlay`

**Option B: Using CLI**

```bash
# Create certificate profile
tizen certificate \
  -a LionsgatePlayAuthor \
  -p YOUR_PASSWORD \
  -c US \
  -s CA \
  -ct "San Francisco" \
  -o "LionsgatePlay" \
  -n "Your Name" \
  -e "your@email.com" \
  -f LionsgatePlayAuthor

# Add to security profile
tizen security-profiles add \
  -n LionsgatePlay \
  -a ~/tizen-studio-data/keystore/author/LionsgatePlayAuthor.p12 \
  -p YOUR_PASSWORD

# Verify
tizen security-profiles list
```

### 3. Prepare App Icons

Create a 512x512 PNG icon:

```bash
cd lionsgate-tizen/icons

# Use your graphic design tool or:
# - Figma: https://www.figma.com
# - Canva: https://www.canva.com
# - Photoshop/GIMP

# Save as icon.png (512x512, PNG, transparent background)
```

---

## Development

### Setup Development Environment

1. **Start React Development Server**
   ```bash
   cd lionsgate-web
   npm install
   npm run dev
   
   # Server starts at http://localhost:3001
   ```

2. **Configure Network Access**
   ```bash
   # Find your local IP
   ifconfig | grep "inet "
   # Example: 192.168.1.100
   
   # Make sure your TV can reach this IP
   # Both TV and computer must be on same network
   ```

3. **Test in Browser First**
   ```bash
   # Open in Chrome
   open http://localhost:3001
   
   # Test with Tizen User Agent (Chrome DevTools):
   # 1. Open DevTools (F12)
   # 2. Click ⋮ menu > More tools > Network conditions
   # 3. Uncheck "Use browser default"
   # 4. Enter: Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36
   ```

### Start Tizen Emulator (Optional)

```bash
# List available emulators
tizen list emulator-instances

# If none exist, create one via Emulator Manager GUI:
open ~/tizen-studio/emulator-manager/emulator-manager.app

# Create new emulator:
# - Platform: TV-samsung-6.0-x86
# - Display: 1920x1080
# - RAM: 2048MB

# Start emulator
emulator-manager start T-samsung-6.0-x86

# Wait for emulator to boot (can take 2-3 minutes)
# When ready, you'll see the Samsung TV home screen
```

---

## Testing

### Test on Emulator

1. **Package the app**
   ```bash
   cd lionsgate-tizen
   
   # Package with certificate
   tizen package -t wgt -s LionsgatePlay
   
   # Output: Creates LionsgatePlayTV.wgt
   ```

2. **Install on emulator**
   ```bash
   # Connect to emulator (usually auto-connected)
   tizen list targets
   
   # Install
   tizen install -n LionsgatePlayTV.wgt -t T-samsung-6.0-x86
   
   # Run
   tizen run -p YOUR_APP_ID.lionsgateplay -t T-samsung-6.0-x86
   ```

3. **Debug in emulator**
   ```bash
   # View logs
   sdb dlog | grep "Lionsgate"
   
   # Open Chrome DevTools
   # Go to: chrome://inspect
   # Find your TV app in the list
   ```

### Test on Real Samsung TV

1. **Enable Developer Mode on TV**
   ```
   1. Press Home on Samsung remote
   2. Go to "Apps"
   3. Press: 1-2-3-4-5 (quickly)
   4. Toggle "Developer Mode" ON
   5. Enter your computer's IP address
   6. Restart TV
   ```

2. **Connect to TV**
   ```bash
   # Get your TV's IP (Settings > Network > Network Status)
   TV_IP="192.168.1.50"  # Replace with your TV's IP
   
   # Connect via SDB
   sdb connect $TV_IP
   
   # Verify connection
   sdb devices
   # Should show your TV
   ```

3. **Install & Run**
   ```bash
   # Install app
   tizen install -n LionsgatePlayTV.wgt -t $TV_IP
   
   # Run app
   tizen run -p YOUR_APP_ID.lionsgateplay -t $TV_IP
   
   # View logs
   sdb dlog | grep "Lionsgate"
   ```

4. **Remote Debugging**
   ```bash
   # Enable Web Inspector
   sdb forward tcp:9999 tcp:9999
   
   # Open Chrome
   open "chrome://inspect"
   
   # Configure: Discover network targets > Add: localhost:9999
   ```

---

## Packaging & Deployment

### Build for Production

1. **Update configurations**
   ```bash
   cd lionsgate-web
   
   # Update .env.tizen
   VITE_DEV_MODE=false
   VITE_ENV=production
   
   # Build React app
   npm run build:tizen
   ```

2. **Update Tizen wrapper**
   ```bash
   cd ../lionsgate-tizen
   nano index.html
   
   # Change iframe src from:
   # <iframe src="http://localhost:3001">
   # To:
   # <iframe src="https://your-production-url.com">
   
   # Or copy built files to lionsgate-tizen/dist/ and use:
   # <iframe src="dist/index.html">
   ```

3. **Package for distribution**
   ```bash
   # Clean previous builds
   rm -f *.wgt
   
   # Package with production certificate
   tizen package -t wgt -s LionsgatePlay
   
   # Verify package
   unzip -l LionsgatePlayTV.wgt
   ```

### Submit to Samsung TV App Store

1. **Prepare Assets**
   - App screenshots (1920x1080, at least 5 images)
   - App description (English + other languages)
   - Privacy policy URL
   - Support email
   - App icon (512x512)

2. **Submit via Seller Office**
   - Login: https://seller.samsungapps.com/
   - Go to your app > "Binary" tab
   - Upload `.wgt` file
   - Fill in all required metadata
   - Submit for review

3. **Review Process**
   - Samsung reviews within 7-14 business days
   - Fix any issues if rejected
   - Resubmit if needed

4. **After Approval**
   - App appears in Samsung TV App Store
   - Can be downloaded by users worldwide
   - Monitor analytics and crash reports

---

## Troubleshooting

### Common Issues

#### "tizen: command not found"
```bash
# Add Tizen to PATH
export PATH=$PATH:~/tizen-studio/tools/ide/bin
export PATH=$PATH:~/tizen-studio/tools

# Add to ~/.zshrc permanently
echo 'export PATH=$PATH:~/tizen-studio/tools/ide/bin' >> ~/.zshrc
source ~/.zshrc
```

#### "Cannot connect to TV"
- ✅ Check TV and computer on same WiFi network
- ✅ Verify Developer Mode enabled on TV
- ✅ Check firewall not blocking SDB (port 26101)
- ✅ Try TV IP in browser: `http://TV_IP:8001/api/v2/`

#### "App failed to install"
- ✅ Check certificate is valid and matches App ID
- ✅ Verify config.xml App ID is correct
- ✅ Try different certificate profile
- ✅ Restart TV and try again

#### "iframe shows blank page"
- ✅ Check React dev server running (`npm run dev`)
- ✅ Verify iframe src URL is accessible from TV
- ✅ Check browser console for CORS errors
- ✅ Try accessing URL directly in TV browser

#### "Remote control not responding"
- ✅ Check `main.js` loaded properly (check console)
- ✅ Verify Tizen APIs available: `console.log(window.tizen)`
- ✅ Check key registration succeeded
- ✅ Try different keys (arrow keys always work)

### Getting Help

- **Samsung Developer Forum**: https://forum.developer.samsung.com/
- **Tizen Documentation**: https://developer.tizen.org/
- **Stack Overflow**: Tag `tizen` + `samsung-smart-tv`
- **Samsung Developer Support**: https://developer.samsung.com/support

---

## 🎉 Success Checklist

- [ ] Tizen Studio installed and working
- [ ] Certificates created and configured
- [ ] config.xml updated with your App ID
- [ ] App icons created (512x512)
- [ ] React app running on http://localhost:3001
- [ ] App packaged successfully (.wgt created)
- [ ] App tested on emulator or real TV
- [ ] Remote control working
- [ ] Ready for Samsung App Store submission

---

## Next Steps

1. **Test thoroughly** on multiple Samsung TV models if possible
2. **Optimize performance** - check loading times and memory usage
3. **Implement analytics** - track user behavior
4. **Add error handling** - graceful fallbacks for network issues
5. **Prepare marketing materials** - screenshots, videos, descriptions
6. **Submit to App Store** - follow Samsung's guidelines
7. **Monitor after launch** - respond to user feedback

Good luck with your Samsung Tizen app! 🚀
