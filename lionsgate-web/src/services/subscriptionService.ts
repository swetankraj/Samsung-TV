// Subscription Service - handles subscription and app configuration

import { apiService } from './api';
import { API_ENDPOINTS } from '../utils/constants';
import type { SubscriptionsResponse } from '../types/api';

export class SubscriptionService {
  /**
   * Get subscriptions and payment methods
   */
  static async getSubscriptions(): Promise<SubscriptionsResponse> {
    try {
      const response = await apiService.get<SubscriptionsResponse>(
        API_ENDPOINTS.SUBSCRIPTIONS
      );
      console.log('Subscriptions data:', response);
      return response;
    } catch (error) {
      console.error('Failed to get subscriptions:', error);
      throw new Error('Failed to load subscriptions.');
    }
  }

  /**
   * Extract logo URL from subscriptions data
   * Specifically looks for "voucher" payment method logo (SVG preferred, PNG as fallback)
   */
  static async getAppLogo(): Promise<string | null> {
    try {
      const subscriptions = await this.getSubscriptions();
      
      // Look for "voucher" payment method specifically
      for (const subscription of subscriptions) {
        const voucherMethod = subscription.paymentMethods.find(
          (method) => method.name === 'voucher'
        );
        
        if (voucherMethod) {
          // Prefer SVG over PNG
          if (voucherMethod.configuration?.logoSVG) {
            console.log('Found voucher logo SVG:', voucherMethod.configuration.logoSVG);
            return voucherMethod.configuration.logoSVG;
          }
          if (voucherMethod.configuration?.logoPNG) {
            console.log('Found voucher logo PNG:', voucherMethod.configuration.logoPNG);
            return voucherMethod.configuration.logoPNG;
          }
        }
      }
      
      console.warn('Voucher logo not found in subscriptions data');
      return null;
    } catch (error) {
      console.error('Failed to get app logo:', error);
      return null;
    }
  }
}

