// Content Service - handles content and home layout API calls

import { apiService } from './api';
import { API_ENDPOINTS, MEDIA_QUERY_PARAMS } from '../utils/constants';
import { getOptimalImageSizes } from '../utils/imageSizes';
import type { HomeLayoutResponse } from '../types/content';

export class ContentService {
  /**
   * Get home screen layout with all content rails
   */
  static async getHomeLayout(): Promise<HomeLayoutResponse> {
    try {
      // Get optimal image sizes based on screen resolution
      const imageSizes = getOptimalImageSizes();
      
      const params = new URLSearchParams({
        platform: MEDIA_QUERY_PARAMS.PLATFORM,
        lang: MEDIA_QUERY_PARAMS.LANG,
        mediaAssetTypes: MEDIA_QUERY_PARAMS.MEDIA_ASSET_TYPES,
        heroWidth: imageSizes.heroWidth,
        heroMainWidth: imageSizes.heroMainWidth,
        posterWidth: imageSizes.posterWidth,
        screenshotWidth: imageSizes.screenshotWidth,
        modules: '0-15',
        origin: MEDIA_QUERY_PARAMS.ORIGIN,
        version: MEDIA_QUERY_PARAMS.VERSION,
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

  /**
   * Get title details including streaming URLs and media content
   */
  static async getTitleDetails(titleId: string): Promise<any> {
    try {
      // Get optimal image sizes based on screen resolution
      const imageSizes = getOptimalImageSizes();
      
      const params = new URLSearchParams({
        platform: MEDIA_QUERY_PARAMS.PLATFORM,
        lang: MEDIA_QUERY_PARAMS.LANG,
        mediaAssetTypes: MEDIA_QUERY_PARAMS.MEDIA_ASSET_TYPES,
        heroWidth: imageSizes.heroWidth,
        heroMainWidth: imageSizes.heroMainWidth,
        posterWidth: imageSizes.posterWidth,
        screenshotWidth: imageSizes.screenshotWidth,
      });

      const response = await apiService.get<any>(
        `/api/media/titles/${titleId}?${params.toString()}`
      );

      console.log('Title details loaded:', response);
      return response;
    } catch (error) {
      console.error('Failed to load title details:', error);
      throw new Error('Failed to load video details. Please try again.');
    }
  }

  /**
   * Get playback entitlement token for DRM content
   */
  static async getPlaybackToken(releasePids: string[]): Promise<{ playbackToken: string }> {
    try {
      const response = await apiService.post<{ playbackToken: string }>(
        '/api/auth/playbackEntitlement',
        {
          releasePids,
          protectionScheme: 'widevine'
        }
      );

      console.log('Playback token received');
      return response;
    } catch (error) {
      console.error('Failed to get playback token:', error);
      throw new Error('Failed to get playback authorization.');
    }
  }

  /**
   * Get series screen layout with all content rails
   */
  static async getSeriesLayout(): Promise<HomeLayoutResponse> {
    try {
      // Get optimal image sizes based on screen resolution
      const imageSizes = getOptimalImageSizes();
      
      const params = new URLSearchParams({
        platform: MEDIA_QUERY_PARAMS.PLATFORM,
        lang: MEDIA_QUERY_PARAMS.LANG,
        mediaAssetTypes: MEDIA_QUERY_PARAMS.MEDIA_ASSET_TYPES,
        heroWidth: imageSizes.heroWidth,
        heroMainWidth: imageSizes.heroMainWidth,
        posterWidth: imageSizes.posterWidth,
        screenshotWidth: imageSizes.screenshotWidth,
        modules: '0-7',
        origin: MEDIA_QUERY_PARAMS.ORIGIN,
        version: MEDIA_QUERY_PARAMS.VERSION,
      });

      const response = await apiService.get<HomeLayoutResponse>(
        `/api/media/v2/layout/series?${params.toString()}`
      );

      console.log('Series layout loaded:', response);
      return response;
    } catch (error) {
      console.error('Failed to load series layout:', error);
      throw new Error('Failed to load series content. Please try again.');
    }
  }
}

