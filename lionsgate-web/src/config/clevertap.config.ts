// CleverTap Configuration
// Production-level setup with environment-based configuration

export interface CleverTapConfig {
  accountId: string;
  passcode: string;
  region: string;
  enableLogging: boolean;
  enablePersonalization: boolean;
  useIP: boolean;
  enableOffline: boolean;
}

// Environment-based configuration
const ENV = import.meta.env.MODE || 'development';

// CleverTap credentials by environment
const CLEVERTAP_CREDENTIALS = {
  development: {
    accountId: 'TEST-4W7-8RK-R67Z',
    passcode: import.meta.env.VITE_CLEVERTAP_PASSCODE || 'YOUR_PASSCODE_HERE',
    region: 'in1',
  },
  staging: {
    accountId: 'TEST-4W7-8RK-R67Z',
    passcode: import.meta.env.VITE_CLEVERTAP_PASSCODE || 'YOUR_PASSCODE_HERE',
    region: 'in1',
  },
  production: {
    accountId: import.meta.env.VITE_CLEVERTAP_ACCOUNT_ID || 'TEST-4W7-8RK-R67Z',
    passcode: import.meta.env.VITE_CLEVERTAP_PASSCODE || 'YOUR_PASSCODE_HERE',
    region: import.meta.env.VITE_CLEVERTAP_REGION || 'in1',
  },
};

// Get credentials for current environment
const getCredentials = () => {
  const env = ENV as keyof typeof CLEVERTAP_CREDENTIALS;
  return CLEVERTAP_CREDENTIALS[env] || CLEVERTAP_CREDENTIALS.development;
};

// CleverTap Configuration
export const clevertapConfig: CleverTapConfig = {
  ...getCredentials(),
  enableLogging: ENV === 'development', // Enable logging in dev mode only
  enablePersonalization: true, // Enable CleverTap personalization features
  useIP: false, // Don't use IP for location (TV apps don't need this)
  enableOffline: true, // Enable offline event queuing
};

// Validation helper
export const isCleverTapConfigured = (): boolean => {
  const { accountId, passcode } = clevertapConfig;
  return (
    !!accountId &&
    !!passcode &&
    accountId !== 'YOUR_ACCOUNT_ID_HERE' &&
    passcode !== 'YOUR_PASSCODE_HERE'
  );
};

// CleverTap configuration validation with helpful error messages
export const validateCleverTapConfig = (): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const { accountId, passcode, region } = clevertapConfig;

  if (!accountId || accountId === 'YOUR_ACCOUNT_ID_HERE') {
    errors.push('CleverTap Account ID is not configured. Please set VITE_CLEVERTAP_ACCOUNT_ID in .env file.');
  }

  if (!passcode || passcode === 'YOUR_PASSCODE_HERE') {
    errors.push('CleverTap Passcode is not configured. Please set VITE_CLEVERTAP_PASSCODE in .env file.');
  }

  if (!region) {
    errors.push('CleverTap Region is not configured. Please set VITE_CLEVERTAP_REGION in .env file.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

