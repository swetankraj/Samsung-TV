// Dynamic Image Size Calculator based on TV Screen Resolution

export interface ImageSizeConfig {
  heroWidth: string;
  heroMainWidth: string;
  posterWidth: string;
  screenshotWidth: string;
}

/**
 * Calculate optimal image sizes based on screen resolution
 */
export const getOptimalImageSizes = (): ImageSizeConfig => {
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;
  
  console.log(`Screen Resolution Detected: ${screenWidth}x${screenHeight}`);

  // 4K TVs (3840x2160 or higher)
  if (screenWidth >= 3840) {
    console.log('Using 4K image sizes');
    return {
      heroWidth: '1600',
      heroMainWidth: '1536',
      posterWidth: '480',
      screenshotWidth: '900',
    };
  }
  
  // QHD/2K TVs (2560x1440)
  else if (screenWidth >= 2560) {
    console.log('Using QHD/2K image sizes');
    return {
      heroWidth: '1200',
      heroMainWidth: '1280',
      posterWidth: '360',
      screenshotWidth: '720',
    };
  }
  
  // Full HD TVs (1920x1080) - Most common
  else if (screenWidth >= 1920) {
    console.log('Using Full HD image sizes');
    return {
      heroWidth: '900',
      heroMainWidth: '840',
      posterWidth: '240',
      screenshotWidth: '450',
    };
  }
  
  // HD Ready TVs (1280x720)
  else if (screenWidth >= 1280) {
    console.log('Using HD Ready image sizes');
    return {
      heroWidth: '600',
      heroMainWidth: '640',
      posterWidth: '180',
      screenshotWidth: '360',
    };
  }
  
  // Lower resolution TVs
  else {
    console.log('Using standard definition image sizes');
    return {
      heroWidth: '480',
      heroMainWidth: '512',
      posterWidth: '150',
      screenshotWidth: '300',
    };
  }
};

/**
 * Get screen resolution info for debugging
 */
export const getScreenInfo = () => {
  return {
    width: window.screen.width,
    height: window.screen.height,
    availWidth: window.screen.availWidth,
    availHeight: window.screen.availHeight,
    pixelRatio: window.devicePixelRatio,
    orientation: window.screen.orientation?.type || 'landscape',
  };
};

