// API Configuration
export const API_BASE_URL = 'https://lgi-app-prod-api.lionsgateplay.com';
export const API_DEV_BASE_URL = 'https://lgi-dev-app-api.lionsgateplay.com';
export const WEB_APP_URL = 'https://lionsgateplay.com';
export const AUTH_API_BASE_URL = import.meta.env.VITE_AUTH_API_BASE_URL || 'http://ec2-13-232-105-200.ap-south-1.compute.amazonaws.com:4000';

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
  MEDIA: '/api/media',
  AUTH: '/api/auth',
  // New auth endpoints
  AUTH_SIGNIN: '/auth/signin',
  AUTH_VERIFY: '/auth/verify',
} as const;

// Required Headers
export const API_HEADERS = {
  CLIENT_TYPE: 'lg-webos',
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
  AUTH_SESSION: 'lionsgate_auth_session',
  AUTH_IDENTIFIER: 'lionsgate_auth_identifier',
  ID_TOKEN: 'lionsgate_id_token',
  ACCESS_TOKEN: 'lionsgate_access_token',
  REFRESH_TOKEN: 'lionsgate_refresh_token',
} as const;

// App Configuration
export const APP_CONFIG = {
  NAME: 'Lionsgate Play TV',
  VERSION: '1.0.0',
  SPLASH_DURATION: 3000, // 3 seconds
} as const;

// Image Size Parameters for API (matching Postman working config)
export const IMAGE_SIZES = {
  HERO_WIDTH: '900',       // Postman working value
  HERO_MAIN_WIDTH: '840',  // Postman working value
  POSTER_WIDTH: '240',     // Postman working value
  SCREENSHOT_WIDTH: '450', // Postman working value
} as const;

// Media API Query Parameters
export const MEDIA_QUERY_PARAMS = {
  PLATFORM: 'smarttv',
  LANG: 'en',
  MEDIA_ASSET_TYPES: 'dash_widevine_spa,dash_t01_series_spa,dash_t01_movie_spa,filmstrip_bs,dfxp_en_spa,dfxp_ar_spa,dfxp_fr_spa',
  ORIGIN: 'lg-webos',
  VERSION: '2',
} as const;

