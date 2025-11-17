// LG webOS TV Remote Control Key Codes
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
  HOME: 10000,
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
  // PLATFORM-SPECIFIC VALUES (LG webOS)
  // ===================
  
  BACK: 461,        // LG webOS specific value
  EXIT: 27,         // LG webOS specific value
  
  // ===================
  // OPTIONAL KEYS (Not supported on LG, use 0 as placeholder)
  // ===================
  
  PLAY_PAUSE: 0,         // Not available on LG
  CHANNEL_LIST: 0,       // Not available on LG
  PREVIOUS_CHANNEL: 0,   // Not available on LG
  INFO: 0,               // Not available on LG
  TOOLS: 0,              // Not available on LG
  SOURCE: 0,             // Not available on LG
  GUIDE: 0,              // Not available on LG
  CAPTION: 0,            // Not available on LG
} as const;

export type RemoteKeyType = typeof RemoteKey[keyof typeof RemoteKey];

export type RemoteKeyHandler = (keyCode: RemoteKeyType, event: KeyboardEvent) => void;

// Helper to check if a key is supported (non-zero)
export const isKeySupported = (keyCode: number): boolean => {
  return keyCode !== 0 && Object.values(RemoteKey).includes(keyCode as RemoteKeyType);
};

