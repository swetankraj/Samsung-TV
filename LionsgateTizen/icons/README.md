# Placeholder Icons

These are placeholder icons for the Samsung Tizen app.

## TODO: Replace with Actual Icons

You need to create the following icon files:

1. **icon.png** (512x512 pixels)
   - Main app icon
   - Required for app installation
   - Use PNG format with transparency

2. **largeIcon.png** (Optional, 1280x720 pixels)
   - Displayed in Samsung Smart Hub
   - Use PNG format

## Creating Icons

You can use the provided `icon.png.svg` as a template and convert it to PNG:

```bash
# Using ImageMagick or similar tool
convert icon.png.svg -resize 512x512 icon.png

# Or use online tools like:
# - https://www.figma.com
# - https://www.canva.com
# - https://cloudconvert.com/svg-to-png
```

## Icon Requirements

- Format: PNG with transparency
- Size: 512x512 pixels (minimum)
- Background: Transparent or solid color
- Brand colors: Use Lionsgate brand colors (#dcec18 yellow, #000000 black)
- Must be clear and recognizable at small sizes

## Current Status

⚠️ **Using placeholder icon** - Replace before production deployment!
