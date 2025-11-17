// RTK Query API for Content (Home, Series, Movies, etc.)

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL, MEDIA_QUERY_PARAMS, STORAGE_KEYS } from '../../utils/constants';
import { getOptimalImageSizes } from '../../utils/imageSizes';
import type { HomeLayoutResponse, TitleDetailResponse } from '../../types/content';

export const contentApi = createApi({
  reducerPath: 'contentApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { endpoint }) => {
      // Public endpoints that don't require authentication
      const publicEndpoints = ['getHomeLayout', 'getSeriesLayout', 'getMoviesLayout', 'getTitleDetails'];
      
      // Only add authorization token for protected endpoints
      if (!publicEndpoints.includes(endpoint || '')) {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (token && !token.startsWith('dev-token-')) { // Ignore dev tokens
          headers.set('authorization', token);
        }
      }
      
      headers.set('client-type', 'lg-webos');
      return headers;
    },
  }),
  tagTypes: ['Home', 'Series', 'Movies', 'TitleDetails'],
  endpoints: (builder) => ({
    // Get Home Layout
    getHomeLayout: builder.query<HomeLayoutResponse, void>({
      query: () => {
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
        return `/api/media/v2/layout/home?${params.toString()}`;
      },
      providesTags: ['Home'],
    }),

    // Get Series Layout
    getSeriesLayout: builder.query<HomeLayoutResponse, void>({
      query: () => {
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
        return `/api/media/v2/layout/series?${params.toString()}`;
      },
      providesTags: ['Series'],
    }),

    // Get Movies Layout
    getMoviesLayout: builder.query<HomeLayoutResponse, void>({
      query: () => {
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
        return `/api/media/v2/layout/movies?${params.toString()}`;
      },
      providesTags: ['Movies'],
    }),

    // Get Title Details
    getTitleDetails: builder.query<TitleDetailResponse, string>({
      query: (titleId) => {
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
        return `/api/media/titles/${titleId}?${params.toString()}`;
      },
      providesTags: (_result, _error, titleId) => [{ type: 'TitleDetails', id: titleId }],
    }),

    // Get Playback Token
    getPlaybackToken: builder.mutation<{ playbackToken: string }, string[]>({
      query: (releasePids) => ({
        url: '/api/auth/playbackEntitlement',
        method: 'POST',
        body: {
          releasePids,
          protectionScheme: 'widevine'
        },
      }),
    }),
  }),
});

export const {
  useGetHomeLayoutQuery,
  useGetSeriesLayoutQuery,
  useGetMoviesLayoutQuery,
  useGetTitleDetailsQuery,
  useGetPlaybackTokenMutation,
} = contentApi;

