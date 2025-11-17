// Samsung Tizen TV Remote Control Key Codes
// This file structure is identical across platforms, only values differ

export const RemoteKey = {
  // ===================
  // COMMON KEYS (Same across all platforms)
  // ===================
  
  // Arrow keys
  ARROW_UP: 38,
  ARROW_DOWN: 40,
  ARROW_LEFT: 37,
  ARROW_RIGHT: 39,
  
  // Action keys
  ENTER: 13,
  HOME: 10182,       // Samsung Tizen Home key
  MENU: 18,
  
  // Media keys
  PLAY: 415,
  PAUSE: 19,
  STOP: 413,
  REWIND: 412,
  FAST_FORWARD: 417,
  
  // Volume keys
  VOLUME_UP: 447,
  VOLUME_DOWN: 448,
  MUTE: 449,
  
  // Channel keys
  CHANNEL_UP: 427,
  CHANNEL_DOWN: 428,
  
  // Number keys
  NUM_0: 48,
  NUM_1: 49,
  NUM_2: 50,
  NUM_3: 51,
  NUM_4: 52,
  NUM_5: 53,
  NUM_6: 54,
  NUM_7: 55,
  NUM_8: 56,
  NUM_9: 57,
  
  // Color buttons
  RED_BUTTON: 403,
  GREEN_BUTTON: 404,
  YELLOW_BUTTON: 405,
  BLUE_BUTTON: 406,
  
  // ===================
  // PLATFORM-SPECIFIC VALUES (Samsung Tizen)
  // ===================
  
  BACK: 10009,       // Samsung Tizen specific value (most important!)
  EXIT: 10182,       // Samsung Tizen exit key
  
  // ===================
  // SAMSUNG TIZEN SPECIFIC KEYS
  // ===================
  
  PLAY_PAUSE: 10252,        // Play/Pause toggle
  CHANNEL_LIST: 10073,      // Channel list
  PREVIOUS_CHANNEL: 10190,  // Previous channel
  INFO: 457,                // Info button
  TOOLS: 10135,             // Tools/Settings
  SOURCE: 10072,            // Source/Input
  GUIDE: 458,               // TV Guide
  CAPTION: 10221,           // Caption/Subtitle
  E_MANUAL: 10146,          // E-Manual
  PICTURE_SIZE: 10140,      // Picture size
  SOCCER: 10228,            // Soccer mode
  SEARCH: 10225,            // Search
  
} as const;

export type RemoteKeyType = typeof RemoteKey[keyof typeof RemoteKey];

export type RemoteKeyHandler = (keyCode: RemoteKeyType, event: KeyboardEvent) => void;

// Helper to check if a key is supported (non-zero)
export const isKeySupported = (keyCode: number): boolean => {
  return keyCode !== 0 && Object.values(RemoteKey).includes(keyCode as RemoteKeyType);
};

// Platform detection helper
export const isTizen = (): boolean => {
  return navigator.userAgent.includes('Tizen') || 
         navigator.userAgent.includes('SMART-TV') ||
         (typeof window !== 'undefined' && 'tizen' in window);
};

// Platform name
export const getPlatform = (): string => {
  return isTizen() ? 'Samsung Tizen' : 'LG webOS';
};
