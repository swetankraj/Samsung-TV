// Content and Home Layout Types

export interface ContentImage {
  heroMain?: string;
  hero?: string;
  poster?: string;
  screenshot?: string;
  posterLandscape?: string;
  logoSvg?: string;
  logoPng?: string;
  heroMainFullscreen?: string;
}

export interface ContentItem {
  id: number;
  guid?: string;
  title: string;
  friendlyTitle?: string;
  programType: 'movie' | 'series';
  hasFrenchAudio: boolean;
  ageRating: number;
  addonContent: string;
  brandContent: string | null;
  subscription: string[];
  isLive: boolean;
  images: ContentImage;
  assetTypes: string[];
  assetTypesPriority: string;
  contentOwnership: string[];
  badges: string[];
  freeToAir: boolean;
  tagList: {
    categories: string[];
    free?: string[];
  };
  duration?: {
    low: number;
    high: number;
  };
  progress?: {
    percentage: number;
    playbackTime: number;
  };
  rating?: number;
  total?: number;
}

export interface ModuleStyle {
  showBadges: {
    premium: boolean;
    free: boolean;
    store: boolean;
    top10: boolean;
  };
  pinned: boolean;
  cType: string;
  excludeTVOD?: boolean;
}

export interface LayoutModule {
  id: number;
  guid: string;
  title: string;
  friendlyTitle: string;
  layoutOrder: number;
  imageType: string;
  type: string;
  category: string;
  isDynamic?: boolean;
  items?: number;
  style: ModuleStyle;
  contentRules?: any;
  action: string;
  cta?: string | null;
  filter?: string | null;
  schema: string;
  visibility: {
    default: boolean;
    countries: Record<string, boolean>;
  };
}

export interface Module {
  id: number;
  peg$pEGModuleUrlType?: string;
  title?: string;
  friendlyTitle?: string;
  contentRules?: any;
  style?: ModuleStyle;
  order?: any;
  visibility?: any;
  action: string;
  category: string;
  schema: string;
  region: string;
  titles: ContentItem[];
  seq: number;
}

export interface HomeLayoutResponse {
  layout: {
    total: number;
    'x-token': string;
    'x-query': string;
    modules: LayoutModule[];
    runtime: number;
  };
  modules: Module[];
}

// Title Detail Types
export interface TitleDetailResponse {
  title: string;
  description: string;
  longDescription: string;
  shortDescription: string;
  languages: string[];
  imageMediaIds?: Array<{
    mediaId: string;
    isPrimary: boolean;
    imageType: string;
  }>;
  year: number;
  countryOfOrigin?: string;
  friendlyTitle4Url?: string;
  programType: 'movie' | 'series';
  mediaContentDownloadUrl?: string;
  contentDescriptors?: string;
  country?: string[];
  addonContent?: string;
  id: string;
  ageRating: string;
  images: {
    heroMain?: string;
    hero?: string;
    poster?: string;
  };
  tagList: {
    categories: string[];
    genres: string[];
  };
  credits: {
    actors: string[];
    directors: string[];
  };
  mediaContent: Array<{
    mediaId: string;
    mediaGuid: string;
    availableDate?: string;
    expirationDate?: number;
    credits: number;
    content: {
      filmstrip?: string;
      trailer?: string;
      subtitles?: Record<string, string>;
      video?: {
        streamingUrl: string;
        duration: number;
        releasePid: string[];
        releaseUrl: string;
      };
    };
  }>;
}

