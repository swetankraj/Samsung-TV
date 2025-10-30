// API Configuration
export const API_BASE_URL = 'https://lgi-app-prod-api.lionsgateplay.com';
export const API_DEV_BASE_URL = 'https://lgi-dev-app-api.lionsgateplay.com';
export const WEB_APP_URL = 'https://lionsgateplay.com';

// API Endpoints
export const API_ENDPOINTS = {
  GENERATE_PIN: '/api/settings/generate-pin',
  LOGIN_PIN: '/api/settings/login-pin',
  LOGIN_V2: '/api/auth/v2/login',
  USER_PROFILE: '/api/settings/user',
  SUBSCRIPTIONS: '/api/payments/payment/subscriptions?country=in',
  VALIDATE_PHONE: '/api/mobile/validate-phone',
  GENERATE_OTP: '/api/auth/v2/login/generate/otp',
  VERIFY_OTP: '/api/auth/v2/login',
  HOME_LAYOUT: '/api/media/v2/layout/home',
} as const;

// Required Headers
export const API_HEADERS = {
  CLIENT_TYPE: 'samsung-tizen',
  CONTENT_TYPE: 'application/json;charset=UTF-8',
} as const;

// Polling Configuration
export const POLLING_CONFIG = {
  INTERVAL: 5000, // 5 seconds
  MAX_ATTEMPTS: 120, // 10 minutes total (120 * 5s)
} as const;

// PIN Configuration
export const PIN_CONFIG = {
  EXPIRES_IN: 600, // 10 minutes
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'lionsgate_auth_token',
  SPX_TOKEN: 'lionsgate_spx_token',
  USER_ID: 'lionsgate_user_id',
  USER_DATA: 'lionsgate_user_data',
} as const;

// App Configuration
export const APP_CONFIG = {
  NAME: 'Lionsgate Play TV',
  VERSION: '1.0.0',
  SPLASH_DURATION: 3000, // 3 seconds
} as const;

