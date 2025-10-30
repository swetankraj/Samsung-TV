# Deployment Guide

## 🚀 Production Deployment Steps

### Step 1: Build the React App

```bash
cd lionsgate-web
npm run build:prod
```

This creates an optimized production build in `dist/` folder.

### Step 2: Deploy to Web Server

Choose one of these options:

#### Option A: Deploy to Netlify (Easiest)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd dist
netlify deploy --prod
```

Your URL will be something like: `https://your-app.netlify.app`

#### Option B: Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### Option C: Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build:prod

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DIST_ID \
  --paths "/*"
```

#### Option D: Deploy to Your Own Server

```bash
# Build locally
npm run build:prod

# Copy to server
scp -r dist/* user@your-server.com:/var/www/lionsgate-play/

# Or use rsync
rsync -avz dist/ user@your-server.com:/var/www/lionsgate-play/
```

**NGINX Configuration:**

```nginx
server {
    listen 80;
    server_name lionsgate-play.your-domain.com;
    
    root /var/www/lionsgate-play;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Step 3: Update LG TV Wrapper

Once your React app is deployed, update the LG TV wrapper:

**File:** `LionsgatePlayTV/index.html`

```html
<iframe 
    id="app-iframe" 
    src="https://your-deployed-url.com/" 
    allow="autoplay; fullscreen; encrypted-media"
    allowfullscreen>
</iframe>
```

### Step 4: Create .ipk File

```bash
# Navigate to LG TV wrapper
cd LionsgatePlayTV

# Package the app
ares-package .

# This creates: com.lionsgate.play.tv_1.0.0_all.ipk
```

### Step 5: Install on LG TV

#### Development Testing:

```bash
# Add your TV (one time setup)
ares-setup-device

# Install
ares-install --device YOUR_TV_NAME com.lionsgate.play.tv_1.0.0_all.ipk

# Launch
ares-launch --device YOUR_TV_NAME com.lionsgate.play.tv
```

#### Production Release:

Submit the .ipk file to LG Content Store:
1. Go to https://seller.lgappstv.com/
2. Create a new app submission
3. Upload your .ipk file
4. Fill in app details, screenshots, descriptions
5. Submit for review

## 🔧 Environment Configuration

Create these files (not tracked in git):

**`.env.development`:**
```env
VITE_API_BASE_URL=https://lgi-app-prod-api.lionsgateplay.com
VITE_WEB_APP_URL=https://lgi-lg.lionsgateplay.com
VITE_ENV=development
```

**`.env.production`:**
```env
VITE_API_BASE_URL=https://lgi-app-prod-api.lionsgateplay.com
VITE_WEB_APP_URL=https://lgi-lg.lionsgateplay.com
VITE_ENV=production
```

## 📋 Pre-Deployment Checklist

- [ ] Test activation flow works
- [ ] Test PIN generation and polling
- [ ] Test iframe loads correctly
- [ ] Test remote control navigation
- [ ] Test on actual LG TV
- [ ] Verify all API endpoints work
- [ ] Check error handling
- [ ] Test authentication flow
- [ ] Verify splash screen displays
- [ ] Check console for errors
- [ ] Test app performance
- [ ] Verify CORS is configured
- [ ] Check SSL certificates

## 🎯 Quick Deploy Script

Create `deploy.sh`:

```bash
#!/bin/bash

echo "🚀 Starting deployment..."

# Build React app
echo "📦 Building React app..."
cd lionsgate-web
npm run build:prod

# Deploy to server (customize for your setup)
echo "🌐 Deploying to server..."
# rsync -avz dist/ user@server:/var/www/lionsgate-play/
# Or use your preferred deployment method

# Package LG TV app
echo "📱 Packaging LG TV app..."
cd ../LionsgatePlayTV
ares-package .

echo "✅ Deployment complete!"
echo "📦 IPK file: com.lionsgate.play.tv_1.0.0_all.ipk"
```

Make executable:
```bash
chmod +x deploy.sh
```

Run:
```bash
./deploy.sh
```

## 🧪 Testing Deployed App

### Test on Browser:
```bash
# Preview production build locally
npm run preview
```

Visit: http://localhost:3000

### Test on LG TV Emulator:
1. Launch webOS TV Emulator
2. Install .ipk file
3. Launch app
4. Test with emulator remote

### Test on Real LG TV:
1. Enable Developer Mode
2. Install .ipk via ares-install
3. Launch and test thoroughly

## 🐛 Common Issues

### Issue: Iframe not loading

**Solution:**
- Check CORS headers on iframe URL
- Verify X-Frame-Options allows embedding
- Check Content-Security-Policy

### Issue: API calls failing

**Solution:**
- Verify API_BASE_URL is correct
- Check CORS is enabled on backend
- Ensure `client-type: lg-webos` header is sent

### Issue: Remote control not working

**Solution:**
- Test keyboard events work
- Verify event listeners attached
- Check key codes match

## 📊 Monitoring

Consider adding:
- Google Analytics
- Error tracking (Sentry)
- Performance monitoring
- User analytics

## 🔒 Security

- Always use HTTPS
- Validate all user inputs
- Sanitize data from iframe
- Keep dependencies updated
- Use environment variables for secrets

## 📱 LG Content Store Submission

Required assets:
- App icon (80x80px)
- Large icon (130x130px)
- Screenshots (1920x1080px) - at least 3
- App description
- Privacy policy URL
- Support email

Review process typically takes 5-7 business days.

---

**Need help? Check README.md for more details.**

