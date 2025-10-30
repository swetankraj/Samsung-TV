// Authentication Service - handles all auth-related API calls

import { apiService } from './api';
import { API_ENDPOINTS, STORAGE_KEYS } from '../utils/constants';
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
        
        return response;
      }
      
      throw new Error('PIN not yet verified');
    } catch (error: any) {
      // Don't log error for pending status (expected during polling)
      if (error.response?.status === 404 || error.response?.status === 400) {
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
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return apiService.isAuthenticated();
  }

  /**
   * Logout user
   */
  static logout(): void {
    apiService.clearAuth();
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
      }
      
      return response;
    } catch (error) {
      console.error('OTP verification failed:', error);
      throw new Error('Invalid OTP. Please try again.');
    }
  }
}

