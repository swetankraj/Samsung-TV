# 🔔 ACTION REQUIRED - Update These Before Deployment

This file lists all placeholder values that MUST be updated before deploying to production.

## 🚨 CRITICAL - Update Immediately

### 1. Samsung App ID in config.xml

**File:** `lionsgate-tizen/config.xml`  
**Lines:** 10-11

**Current (PLACEHOLDER):**
```xml
<tizen:application id="abc123456.lionsgateplay" 
                   package="abc123456" 
                   required_version="6.0"/>
```

**Replace with:**
```xml
<tizen:application id="YOUR_SAMSUNG_DEV_ID.lionsgateplay" 
                   package="YOUR_SAMSUNG_DEV_ID" 
                   required_version="6.0"/>
```

**Where to get it:**
1. Go to https://seller.samsungapps.com/
2. Register/Login
3. Create new TV App
4. Your App ID will be shown (format: abc123456)

---

### 2. App Icon

**File:** `lionsgate-tizen/icons/icon.png`  
**Status:** ❌ MISSING - Only placeholder SVG exists

**Required:**
- Size: 512x512 pixels
- Format: PNG with transparency
- Quality: High resolution
- Branding: Use Lionsgate colors (#dcec18, #000000)

**Action:**
1. Create icon in design tool (Figma, Photoshop, etc.)
2. Export as PNG, 512x512
3. Save as `lionsgate-tizen/icons/icon.png`
4. Verify icon looks good at small sizes

---

### 3. CleverTap Passcode

**File:** `lionsgate-web/.env.tizen`  
**Status:** ❌ NOT CREATED YET

**Action:**
1. Copy from example:
   ```bash
   cp lionsgate-web/.env.tizen.example lionsgate-web/.env.tizen
   ```

2. Update this line:
   ```
   VITE_CLEVERTAP_PASSCODE=YOUR_PASSCODE_HERE
   ```

**Where to get it:**
- CleverTap Dashboard → Settings → Account
- Or ask your CleverTap admin

---

## ⚠️ IMPORTANT - Update Before Testing on TV

### 4. Production URL in index.html (When Ready)

**File:** `lionsgate-tizen/index.html`  
**Line:** 19

**Current (OK for development):**
```html
<iframe src="http://localhost:3001"></iframe>
```

**For production, change to:**
```html
<iframe src="https://your-production-url.com"></iframe>
```

Or embed built files:
```html
<iframe src="dist/index.html"></iframe>
```

---

### 5. Tizen Studio Certificate

**Status:** ❌ NOT CREATED YET

**Action:**
1. Install Tizen Studio
2. Open Tools → Certificate Manager
3. Create new profile:
   - Profile name: `LionsgatePlay`
   - Type: Samsung TV
   - Author certificate: Create new
   - Distributor: Use Samsung's default

**See:** `SETUP_GUIDE.md` section "Create Certificates"

---

## 📝 Optional - But Recommended

### 6. Update config.xml Metadata

**File:** `lionsgate-tizen/config.xml`  
**Lines:** 22-24

**Current:**
```xml
<name>Lionsgate Play TV</name>
<description>Stream premium movies and TV shows on Lionsgate Play</description>
<author href="http://lionsgateplay.com" email="support@lionsgateplay.com">Lionsgate</author>
```

**Update if needed:**
- App name (if different)
- Description (if you want more detail)
- Support email (if different)
- Company website URL

---

### 7. Disable Dev Mode for Production

**File:** `lionsgate-web/src/config/devMode.ts`  
**Line:** 4

**Current (OK for development):**
```typescript
enabled: true,
```

**For production:**
```typescript
enabled: false,
```

---

### 8. Environment Variables for Production

**File:** `lionsgate-web/.env.tizen`

**Set for production:**
```env
VITE_ENV=production
VITE_DEV_MODE=false
VITE_CLEVERTAP_PASSCODE=actual_passcode_here
```

---

## ✅ Verification Checklist

Before packaging for production, verify:

- [ ] `config.xml` has real Samsung App ID (not abc123456)
- [ ] `icons/icon.png` exists (not just the .svg template)
- [ ] `.env.tizen` created with real CleverTap passcode
- [ ] Certificate profile created in Tizen Studio
- [ ] Dev mode disabled (`devMode.ts` enabled: false)
- [ ] index.html iframe points to production URL (or built files)
- [ ] No "TODO" or "PLACEHOLDER" text in any files

---

## 🔍 How to Find Placeholders

Search for these keywords in your code:

```bash
cd lionsgate-tizen

# Find all TODOs
grep -r "TODO" .

# Find placeholder text
grep -r "abc123456" .
grep -r "YOUR_" .
grep -r "PLACEHOLDER" .
```

---

## 📞 Need Help?

**Samsung App ID:**
- Samsung Seller Office: https://seller.samsungapps.com/
- Support: https://developer.samsung.com/support

**CleverTap:**
- Dashboard: https://dashboard.clevertap.com/
- Support: Your account manager or support@clevertap.com

**Tizen Studio:**
- Download: https://developer.tizen.org/
- Forum: https://forum.developer.samsung.com/

---

## 🎯 Current Status

| Item | Status | Action Required |
|------|--------|-----------------|
| Samsung App ID | ✅ Configured | ID: 3202511042361 |
| Remote Navigation | ✅ Implemented | All keys working |
| App Icon | ❌ Missing | Create 512x512 PNG |
| CleverTap Pass | ❌ Not set | Get from CleverTap dashboard |
| Certificate | ❌ Not created | Create in Tizen Studio |
| Dev Mode | ⚠️ Enabled | Disable for production |
| Production URL | ⚠️ Localhost | Update when deploying |

---

## 💡 Development vs Production

**For Development (Current Setup):**
- ✅ Can use placeholders
- ✅ Dev mode enabled
- ✅ localhost URL ok
- ✅ Can package and test without real App ID

**For Production:**
- ❌ Must replace all placeholders
- ❌ Must disable dev mode
- ❌ Must use production URL
- ❌ Must have real Samsung App ID and certificates

---

**This file will be updated as you complete items. Delete it once all placeholders are replaced!**
