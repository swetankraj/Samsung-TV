// Content Service - handles content and home layout API calls

import { apiService } from './api';
import { API_ENDPOINTS } from '../utils/constants';
import type { HomeLayoutResponse } from '../types/content';

export class ContentService {
  /**
   * Get home screen layout with all content rails
   */
  static async getHomeLayout(): Promise<HomeLayoutResponse> {
    try {
      const params = new URLSearchParams({
        platform: 'smarttv',
        lang: 'en',
        mediaAssetTypes: 'dash_widevine_spa,dash_t01_series_spa,dash_t01_movie_spa,filmstrip_bs,dfxp_en_spa,dfxp_ar_spa,dfxp_fr_spa',
        heroWidth: '900',
        heroMainWidth: '840',
        posterWidth: '240',
        screenshotWidth: '450',
        modules: '0-15',
        origin: 'lg-webos',
        version: '2',
      });

      const response = await apiService.get<HomeLayoutResponse>(
        `${API_ENDPOINTS.HOME_LAYOUT}?${params.toString()}`
      );

      console.log('Home layout loaded:', response);
      return response;
    } catch (error) {
      console.error('Failed to load home layout:', error);
      throw new Error('Failed to load content. Please try again.');
    }
  }
}

