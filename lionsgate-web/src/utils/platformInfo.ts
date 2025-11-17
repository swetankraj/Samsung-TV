/**
 * Platform Information Display
 * 
 * Import and call this in your App.tsx to see current platform configuration
 */

import { getCurrentPlatformConfig, CURRENT_PLATFORM, logPlatform } from '../config/devConfig';

export const displayPlatformInfo = () => {
  const config = getCurrentPlatformConfig();
  
  console.log('\n' + '='.repeat(50));
  console.log('🎮 LIONSGATE PLAY TV - PLATFORM CONFIGURATION');
  console.log('='.repeat(50));
  console.log(`📱 Platform: ${config.name}`);
  console.log(`🔧 Mode: ${CURRENT_PLATFORM.toUpperCase()}`);
  console.log(`🎯 Remote Keys: ${config.remotePath}.ts`);
  console.log(`📡 API Client Type: ${config.apiClientType}`);
  console.log('='.repeat(50) + '\n');
  
  return config;
};

export const getPlatformBadge = (): string => {
  const config = getCurrentPlatformConfig();
  return `[${config.name}]`;
};

export const isPlatformTizen = (): boolean => {
  return CURRENT_PLATFORM === 'tizen';
};

export const isPlatformWebOS = (): boolean => {
  return CURRENT_PLATFORM === 'webos';
};

// Re-export for convenience
export { logPlatform, getCurrentPlatformConfig, CURRENT_PLATFORM };
