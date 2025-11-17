# Lionsgate Play TV - React App

Production-ready React + TypeScript application for LG webOS TV.

## 🚀 Features

- ✅ PIN-based device activation with QR code
- ✅ Real-time polling for activation status
- ✅ Full LG TV remote control support
- ✅ Splash screen with smooth transitions
- ✅ Protected routes with authentication
- ✅ Loads main app in iframe after login
- ✅ TypeScript for type safety
- ✅ Responsive error handling
- ✅ Production-optimized build
- ✅ **CleverTap Analytics Integration** - User tracking, event analytics, and behavioral insights

## 📁 Project Structure

```
lionsgate-web/
├── src/
│   ├── assets/          # Static assets (images, videos)
│   ├── components/      # Reusable components
│   │   └── SplashScreen.tsx
│   ├── pages/           # Page components
│   │   ├── ActivationScreen.tsx
│   │   └── Home.tsx
│   ├── services/        # API services
│   │   ├── api.ts
│   │   └── authService.ts
│   ├── hooks/           # Custom React hooks
│   │   ├── useRemoteControl.ts
│   │   └── useAuth.ts
│   ├── types/           # TypeScript types
│   │   ├── api.ts
│   │   └── remote.ts
│   ├── utils/           # Utility functions
│   │   ├── constants.ts
│   │   └── storage.ts
│   ├── styles/          # CSS styles
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── public/              # Public assets
├── .env.development     # Development environment variables
├── .env.production      # Production environment variables
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🛠️ Setup

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- LG webOS SDK (for .ipk creation)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔧 Configuration

### Environment Variables

Create `.env.development` and `.env.production` files:

```env
# API Configuration
VITE_API_BASE_URL=https://lgi-app-prod-api.lionsgateplay.com
VITE_WEB_APP_URL=https://lgi-lg.lionsgateplay.com
VITE_ENV=production

# CleverTap Analytics (Optional but Recommended)
VITE_CLEVERTAP_ACCOUNT_ID=TEST-4W7-8RK-R67Z
VITE_CLEVERTAP_PASSCODE=your_passcode_here
VITE_CLEVERTAP_REGION=in1
```

**📊 CleverTap Setup**: For detailed CleverTap integration instructions, see [CLEVERTAP_SETUP.md](./CLEVERTAP_SETUP.md)

### API Endpoints Used

- `POST /api/settings/generate-pin` - Generate activation PIN
- `POST /api/settings/login-pin` - Check PIN login status
- `POST /api/auth/v2/login` - Login with credentials
- `GET /api/settings/user` - Get user profile

## 🎮 Remote Control Support

The app supports all LG TV remote keys:

- **Arrow Keys**: Navigation (↑↓←→)
- **OK/Enter**: Select
- **Back**: Go back
- **Exit/Home**: Exit app
- **Media Keys**: Play, Pause, Stop, etc.

## 📱 Activation Flow

1. App launches → Shows splash screen (2-3 seconds)
2. Not authenticated → Shows activation screen
3. Activation screen:
   - Generates 4-letter PIN code
   - Shows QR code
   - Polls API every 5 seconds
4. User scans QR / visits URL on phone/computer
5. User logs in and enters PIN
6. App detects activation → Navigates to home
7. Home screen loads `https://lgi-lg.lionsgateplay.com/` in iframe

## 🏗️ Build & Deployment

### Build for Production

```bash
npm run build
```

Output will be in `dist/` directory.

### Deploy to Web Server

Upload the `dist/` folder contents to your web server or CDN.

**Recommended hosts:**
- Netlify
- Vercel
- AWS S3 + CloudFront
- Your own server with NGINX

### Update LG TV Wrapper

After deployment, update the iframe URL in:
`LionsgatePlayTV/index.html`

```html
<iframe 
    id="app-iframe" 
    src="https://your-deployed-url.com/"
    ...>
</iframe>
```

## 📦 Creating .ipk File

```bash
# Navigate to LG TV wrapper directory
cd ../LionsgatePlayTV

# Package the app
ares-package .

# Install on LG TV (Developer Mode required)
ares-install --device YOUR_TV_NAME com.lionsgate.play.tv_1.0.0_all.ipk

# Launch the app
ares-launch --device YOUR_TV_NAME com.lionsgate.play.tv
```

## 🧪 Testing

### Test on Browser

```bash
npm run dev
```

Use keyboard arrow keys to simulate TV remote.

### Test on LG TV Emulator

1. Build the project: `npm run build`
2. Deploy to local server or test URL
3. Update LG wrapper iframe src
4. Launch in webOS emulator

### Test on Actual LG TV

1. Enable Developer Mode on TV
2. Register TV with webOS CLI
3. Build and package the app
4. Install .ipk on TV
5. Launch and test with actual remote

## 🎨 Customization

### Change Branding

Update these files:
- `/public/lionsgate-play-logo.png` - Logo image
- `src/utils/constants.ts` - API URLs, app name
- `LionsgatePlayTV/appinfo.json` - App metadata
- `LionsgatePlayTV/icon.png` - App icon (80x80)
- `LionsgatePlayTV/largeIcon.png` - Large icon (130x130)

### Add Splash Video

1. Place video in `src/assets/videos/splash.mp4`
2. Update `SplashScreen` component:

```tsx
<SplashScreen 
    videoUrl="/splash.mp4" 
    duration={3000} 
/>
```

## 🐛 Troubleshooting

### App not loading on TV

- Check if TV has internet connection
- Verify iframe URL is accessible
- Check browser console for errors
- Ensure webOS libraries are loaded

### Authentication not working

- Verify API endpoints are reachable
- Check `client-type: lg-webos` header is sent
- Ensure CORS is configured on backend
- Check localStorage is working

### Remote control not responding

- Ensure event listeners are attached
- Check if keyboard events are captured
- Verify key codes match LG remote
- Test with browser dev tools

## 📝 API Headers Required

All API requests must include:

```javascript
{
  'client-type': 'lg-webos',
  'Content-Type': 'application/json;charset=UTF-8',
  'Accept': 'application/json, text/plain, */*'
}
```

Authenticated requests also need:

```javascript
{
  'authorization': '{token from login response}'
}
```

## 🔐 Security

- Tokens stored in localStorage
- Protected routes with authentication check
- API errors handled gracefully
- No sensitive data in client code

## 📊 Performance

- Code splitting with Vite
- Lazy loading of routes
- Minified production build
- Optimized for TV hardware
- < 500KB initial bundle size

## 📈 Analytics

The app includes **CleverTap** analytics integration for tracking:

- User authentication and activation
- Page views and navigation
- Content interactions and video playback
- User behavior and engagement metrics
- Custom events and user properties

**Setup Guide**: See [CLEVERTAP_SETUP.md](./CLEVERTAP_SETUP.md) for complete configuration and usage instructions.

## 🤝 Support

For issues or questions:
1. Check this README
2. Review console logs
3. Test API endpoints with curl
4. Check LG webOS documentation

## 📄 License

Proprietary - Lionsgate

---

**Built with ❤️ for LG webOS TV**
