// Encryption utility using CryptoJS for API requests

import CryptoJS from 'crypto-js';

// Encryption key for phone numbers
// TODO: Replace with actual key from backend team
const ENCRYPTION_KEY = 'lionsgate-play-lg-tv-2024';

/**
 * Encrypt phone number using AES encryption
 * Returns encrypted string in CryptoJS format (Salted__)
 */
export const encryptPhone = (phone: string): string => {
  try {
    const encrypted = CryptoJS.AES.encrypt(phone, ENCRYPTION_KEY);
    const encryptedString = encrypted.toString();
    console.log('Encrypted phone:', encryptedString);
    return encryptedString;
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Failed to encrypt data');
  }
};

/**
 * Decrypt phone number
 */
export const decryptPhone = (encrypted: string): string => {
  try {
    const decrypted = CryptoJS.AES.decrypt(encrypted, ENCRYPTION_KEY);
    const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);
    return decryptedString;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Failed to decrypt data');
  }
};

/**
 * Simple base64 encoding (fallback)
 */
export const encodeBase64 = (text: string): string => {
  return btoa(text);
};

/**
 * Simple base64 decoding (fallback)
 */
export const decodeBase64 = (encoded: string): string => {
  return atob(encoded);
};

