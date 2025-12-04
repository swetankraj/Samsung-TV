// Dev Mode Configuration

export const DEV_MODE = {
  // Enable dev mode - set to false in production
  enabled: false,
  
  // Dev credentials
  dummyPhone: '8104568783',
  dummyOTP: '555555',
  dummyEmail: 'test@lionsgate.com',
  dummyPassword: 'test123',
  
  // Skip actual API calls in dev mode
  skipAPIValidation: true,
  
  // Auto-fill OTP after delay (in ms, set to 0 to disable)
  autoFillOTPDelay: 0,
};

export const isDev = () => DEV_MODE.enabled;

export const getDevOTP = () => DEV_MODE.dummyOTP;

export const getDevEmail = () => DEV_MODE.dummyEmail;

export const getDevPassword = () => DEV_MODE.dummyPassword;

export const shouldSkipAPI = () => DEV_MODE.enabled && DEV_MODE.skipAPIValidation;
