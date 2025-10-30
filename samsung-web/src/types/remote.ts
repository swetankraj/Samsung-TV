// Samsung Tizen TV Remote Control Key Codes

export const LGRemoteKey = {
  // Arrow keys
  ARROW_UP: 38,
  ARROW_DOWN: 40,
  ARROW_LEFT: 37,
  ARROW_RIGHT: 39,
  
  // Action keys
  ENTER: 13,
  BACK: 10009,
  EXIT: 10182,
  HOME: 10000,
  MENU: 18,
  
  // Media keys
  PLAY: 415,
  PAUSE: 19,
  STOP: 413,
  REWIND: 412,
  FAST_FORWARD: 417,
  PLAY_PAUSE: 10252,
  
  // Volume keys
  VOLUME_UP: 447,
  VOLUME_DOWN: 448,
  MUTE: 449, // VolumeMute
  
  // Channel keys
  CHANNEL_UP: 427,
  CHANNEL_DOWN: 428,
  CHANNEL_LIST: 10073,
  PREVIOUS_CHANNEL: 10190,
  
  // Info/Tools/Source/Guide/Caption
  INFO: 457,
  TOOLS: 10135,
  SOURCE: 10072,
  GUIDE: 458,
  CAPTION: 10221,
  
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
} as const;

export type LGRemoteKeyType = typeof LGRemoteKey[keyof typeof LGRemoteKey];

export type RemoteKeyHandler = (keyCode: LGRemoteKeyType, event: KeyboardEvent) => void;
