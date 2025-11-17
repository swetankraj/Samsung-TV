// Authentication Service - handles all auth-related API calls

import { apiService } from './api';
import { analyticsService } from './analyticsService';
import { API_ENDPOINTS, STORAGE_KEYS, AUTH_API_BASE_URL } from '../utils/constants';
import { storage } from '../utils/storage';
import { encryptPhone } from '../utils/encryption';
import type {
  PinGenerateResponse,
  PinLoginResponse,
  LoginSuccessResponse,
  User,
  AuthV2LoginRequest,
} from '../types/api';

export class AuthService {
  /**
   * Generate a new PIN for device activation
   */
  static async generatePin(): Promise<PinGenerateResponse> {
    try {
      const response = await apiService.get<PinGenerateResponse>(
        API_ENDPOINTS.GENERATE_PIN
      );
      console.log('PIN generated:', response);
      
      // Track activation started
      analyticsService.trackEvent('Activation PIN Generated', {
        pin: response.pin,
      });
      
      return response;
    } catch (error) {
      console.error('Failed to generate PIN:', error);
      throw new Error('Failed to generate activation PIN. Please try again.');
    }
  }

  /**
   * Poll to check if user has logged in with the PIN
   */
  static async checkPinLogin(pin: string): Promise<PinLoginResponse> {
    try {
      const response = await apiService.post<PinLoginResponse>(
        API_ENDPOINTS.LOGIN_PIN,
        { pin }
      );
      
      console.log('PIN login response:', response);
      
      // Check if login was successful
      if (response.statusCode === 200 && response.token) {
        // Step 2: Call v2/login to get full encrypted token
        console.log('PIN verified! Getting full token...');
        await this.loginV2(response.uid, response.token);
        
        // Also save user ID
        storage.set(STORAGE_KEYS.USER_ID, response.uid);
        
        // Track activation completed
        analyticsService.trackEvent('Activation Completed', {
          method: 'pin',
          userId: response.uid,
        });
        
        return response;
      }
      
      // If statusCode is not 200, PIN is not yet verified (pending status)
      // This includes 403, 400, 404, etc.
      throw new Error('PENDING');
    } catch (error: any) {
      // If error message is already PENDING, re-throw it
      if (error.message === 'PENDING') {
        throw error;
      }
      
      // Don't log error for pending status (expected during polling)
      if (error.response?.status === 404 || error.response?.status === 400 || error.response?.status === 403) {
        throw new Error('PENDING');
      }
      
      console.error('PIN login check failed:', error);
      throw error;
    }
  }

  /**
   * Login using username and SPX token (v2 API)
   */
  static async loginV2(username: string, password: string): Promise<LoginSuccessResponse> {
    try {
      const payload: AuthV2LoginRequest = {
        username,
        password,
        verifyJwtOnly: true,
      };
      
      const response = await apiService.post<LoginSuccessResponse>(
        API_ENDPOINTS.LOGIN_V2,
        payload
      );
      
      console.log('Login v2 response:', response);
      
      if (response.token) {
        apiService.setAuthToken(response.token);
        storage.set(STORAGE_KEYS.USER_DATA, response.user);
        if (response.spx) {
          storage.set(STORAGE_KEYS.SPX_TOKEN, response.spx);
        }
        
        // Track user login in analytics
        if (response.user) {
          analyticsService.onUserLogin({
            identity: response.user.globalUserId,
            name: `${response.user.firstName} ${response.user.lastName}`.trim(),
            firstName: response.user.firstName,
            lastName: response.user.lastName,
            locale: response.user.locale,
            accountStatus: response.user.settings?.accountStatus,
            profileType: response.user.settings?.profileType,
            customerType: response.user.settings?.customerType,
            vipStatus: response.user.settings?.vip,
            parentalControl: response.user.settings?.parentalControl,
            phone: response.user.phones?.mobile,
            country: response.user.settings?.countryUser,
            lastLoginAt: new Date().toISOString(),
          });
          
          // Track login success event
          analyticsService.trackLogin({
            method: 'pin',
            success: true,
          });
        }
      }
      
      return response;
    } catch (error) {
      console.error('Login v2 failed:', error);
      throw new Error('Login failed. Please try again.');
    }
  }

  /**
   * Get user profile
   */
  static async getUserProfile(): Promise<User> {
    try {
      const response = await apiService.get<User>(API_ENDPOINTS.USER_PROFILE);
      storage.set(STORAGE_KEYS.USER_DATA, response);
      return response;
    } catch (error) {
      console.error('Failed to get user profile:', error);
      throw new Error('Failed to load user profile.');
    }
  }

  /**
   * Set authentication data (token and user)
   */
  static setAuthData(authData: any): void {
    if (authData.token) {
      storage.set(STORAGE_KEYS.AUTH_TOKEN, authData.token);
    }
    if (authData.user) {
      storage.set(STORAGE_KEYS.USER_DATA, authData.user);
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    const accessToken = storage.get(STORAGE_KEYS.ACCESS_TOKEN);
    const legacyToken = storage.get(STORAGE_KEYS.AUTH_TOKEN);
    return !!(accessToken || legacyToken);
  }

  /**
   * Logout user
   */
  static logout(): void {
    // Track logout before clearing data
    analyticsService.onUserLogout();
    
    storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    storage.remove(STORAGE_KEYS.USER_DATA);
    storage.remove(STORAGE_KEYS.SPX_TOKEN);
    storage.remove(STORAGE_KEYS.USER_ID);
    storage.remove(STORAGE_KEYS.AUTH_SESSION);
    storage.remove(STORAGE_KEYS.AUTH_IDENTIFIER);
    storage.remove(STORAGE_KEYS.ID_TOKEN);
    storage.remove(STORAGE_KEYS.ACCESS_TOKEN);
    storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
  }

  /**
   * Get stored user data
   */
  static getUserData(): User | null {
    return storage.get<User>(STORAGE_KEYS.USER_DATA);
  }

  /**
   * Validate phone number (uses dev API)
   */
  static async validatePhone(phone: string): Promise<import('../types/api').ValidatePhoneResponse> {
    try {
      const API_DEV_BASE_URL = 'https://lgi-dev-app-api.lionsgateplay.com';
      const response = await fetch(
        `${API_DEV_BASE_URL}${API_ENDPOINTS.VALIDATE_PHONE}?phone=${encodeURIComponent(phone)}`,
        {
          headers: {
            'Accept': '*/*',
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (!response.ok) {
        throw new Error('Phone validation failed');
      }
      
      const data = await response.json();
      console.log('Phone validation:', data);
      return data;
    } catch (error) {
      console.error('Phone validation failed:', error);
      throw new Error('Invalid phone number');
    }
  }

  /**
   * Generate OTP for phone number
   */
  static async generateOTP(phone: string, isRetry: boolean = false): Promise<import('../types/api').GenerateOTPResponse> {
    try {
      // Encrypt phone number using AES encryption
      const encryptedPhone = encryptPhone(phone);
      
      console.log('Generating OTP for phone:', phone);
      console.log('Encrypted username:', encryptedPhone);
      
      const payload: import('../types/api').GenerateOTPRequest = {
        username: encryptedPhone,
        language: 'en',
        retriedRequest: isRetry,
      };
      
      const response = await apiService.post<import('../types/api').GenerateOTPResponse>(
        API_ENDPOINTS.GENERATE_OTP,
        payload
      );
      
      console.log('OTP generated:', response);
      
      // Track OTP requested
      analyticsService.trackEvent('OTP Requested', {
        method: 'phone',
        isRetry: isRetry,
      });
      
      return response;
    } catch (error) {
      console.error('Failed to generate OTP:', error);
      throw new Error('Failed to generate OTP. Please try again.');
    }
  }

  /**
   * Verify OTP and login
   */
  static async verifyOTP(
    phone: string,
    otp: string,
    trxId: string
  ): Promise<import('../types/api').VerifyOTPResponse> {
    try {
      // Encrypt phone number using AES encryption
      const encryptedPhone = encryptPhone(phone);
      
      console.log('Verifying OTP for phone:', phone);
      console.log('Encrypted username:', encryptedPhone);
      console.log('OTP:', otp);
      console.log('Transaction ID:', trxId);
      
      const payload: import('../types/api').VerifyOTPRequest = {
        otp,
        username: encryptedPhone,
        otpLoginTrx_id: trxId,
        otpLogin: true,
        password: '123456', // Required by API but not used for OTP login
        cookie: true,
      };
      
      const response = await apiService.post<import('../types/api').VerifyOTPResponse>(
        API_ENDPOINTS.VERIFY_OTP,
        payload
      );
      
      console.log('OTP verified successfully:', response);
      
      // Save tokens
      if (response.token) {
        apiService.setAuthToken(response.token);
        storage.set(STORAGE_KEYS.USER_DATA, response.user);
        if (response.spx) {
          storage.set(STORAGE_KEYS.SPX_TOKEN, response.spx);
        }
        
        // Track user login in analytics
        if (response.user) {
          analyticsService.onUserLogin({
            identity: response.user.globalUserId,
            name: `${response.user.firstName} ${response.user.lastName}`.trim(),
            firstName: response.user.firstName,
            lastName: response.user.lastName,
            locale: response.user.locale,
            accountStatus: response.user.settings?.accountStatus,
            profileType: response.user.settings?.profileType,
            customerType: response.user.settings?.customerType,
            vipStatus: response.user.settings?.vip,
            parentalControl: response.user.settings?.parentalControl,
            phone: response.user.phones?.mobile,
            country: response.user.settings?.countryUser,
            lastLoginAt: new Date().toISOString(),
          });
          
          // Track OTP verified event
          analyticsService.trackEvent('OTP Verified', {
            method: 'otp',
            success: true,
          });
          
          // Track login success
          analyticsService.trackLogin({
            method: 'otp',
            success: true,
          });
        }
      }
      
      return response;
    } catch (error) {
      console.error('OTP verification failed:', error);
      throw new Error('Invalid OTP. Please try again.');
    }
  }

  /**
   * New Sign In flow - Step 1: Generate OTP
   */
  static async signIn(identifier: string): Promise<import('../types/api').SignInResponse> {
    try {
      console.log('Signing in with identifier:', identifier);
      
      // Determine if identifier is email or phone
      const isEmail = identifier.includes('@');
      const payload: import('../types/api').SignInRequest = isEmail 
        ? { email: identifier }
        : { phone: identifier };
      
      const response = await fetch(`${AUTH_API_BASE_URL}${API_ENDPOINTS.AUTH_SIGNIN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        throw new Error('Failed to initiate sign in');
      }
      
      const data: import('../types/api').SignInResponse = await response.json();
      console.log('Sign in response:', data);
      
      // Store session and identifier for verify step
      storage.set(STORAGE_KEYS.AUTH_SESSION, data.session);
      storage.set(STORAGE_KEYS.AUTH_IDENTIFIER, data.identifier);
      
      // Track OTP requested
      analyticsService.trackEvent('OTP Requested', {
        method: 'new_auth',
        identifier: data.identifier,
      });
      
      return data;
    } catch (error) {
      console.error('Sign in failed:', error);
      throw new Error('Failed to send OTP. Please try again.');
    }
  }

  /**
   * New Verify OTP flow - Step 2: Verify OTP and complete authentication
   */
  static async verifyOTPNew(
    identifier: string,
    otp: string,
    session: string
  ): Promise<import('../types/api').VerifyOTPNewResponse> {
    try {
      console.log('Verifying OTP:', { identifier, otp: otp.substring(0, 2) + '****' });
      
      const payload: import('../types/api').VerifyOTPNewRequest = {
        identifier,
        otp,
        session,
      };
      
      const response = await fetch(`${AUTH_API_BASE_URL}${API_ENDPOINTS.AUTH_VERIFY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Invalid OTP' }));
        throw new Error(errorData.message || 'Invalid OTP');
      }
      
      const data: import('../types/api').VerifyOTPNewResponse = await response.json();
      console.log('OTP verified successfully');
      
      // Store tokens
      storage.set(STORAGE_KEYS.ID_TOKEN, data.idToken);
      storage.set(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken);
      storage.set(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);
      storage.set(STORAGE_KEYS.AUTH_TOKEN, data.accessToken); // For compatibility
      
      // Clear session data
      storage.remove(STORAGE_KEYS.AUTH_SESSION);
      storage.remove(STORAGE_KEYS.AUTH_IDENTIFIER);
      
      // Parse user info from idToken (JWT)
      try {
        const tokenPayload = JSON.parse(atob(data.idToken.split('.')[1]));
        const userData = {
          globalUserId: tokenPayload.sub || tokenPayload['cognito:username'],
          email: tokenPayload.email,
          firstName: tokenPayload.email?.split('@')[0] || 'User',
          lastName: '',
          locale: 'en',
          settings: {
            accountStatus: 'active',
          },
        };
        storage.set(STORAGE_KEYS.USER_DATA, userData);
        
        // Track user login
        analyticsService.onUserLogin({
          identity: userData.globalUserId,
          name: userData.firstName,
          firstName: userData.firstName,
          lastName: userData.lastName,
          locale: userData.locale,
          accountStatus: 'active',
          email: tokenPayload.email,
          lastLoginAt: new Date().toISOString(),
        });
      } catch (parseError) {
        console.error('Failed to parse user data from token:', parseError);
      }
      
      // Track login success
      analyticsService.trackEvent('OTP Verified', {
        method: 'new_auth',
        success: true,
      });
      
      analyticsService.trackLogin({
        method: 'otp',
        success: true,
      });
      
      return data;
    } catch (error) {
      console.error('OTP verification failed:', error);
      throw error;
    }
  }
}

