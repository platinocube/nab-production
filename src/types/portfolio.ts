export type PlatformType =
  | 'youtube'
  | 'instagram'
  | 'canva'
  | 'facebook'
  | 'vimeo'
  | 'gdrive'
  | 'video-file'
  | 'image'
  | 'other';

export type MediaKind = 'video' | 'photo' | 'design' | 'radio';

export type AspectMode = '16/9' | '9/16' | '4/5' | '1/1';

export interface PortfolioItem {
  id: string;
  title: string;
  titleAr?: string;
  client: string;
  category: MediaKind;
  platform: PlatformType;
  sourceUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
  aspectRatio: AspectMode;
  description: string;
  descriptionAr?: string;
  featured: boolean;
  year: string;
  tags: string[];
  createdAt: string;
}

export interface ParsedEmbedResult {
  platform: PlatformType;
  embedUrl: string;
  thumbnailUrl: string;
  suggestedAspect: AspectMode;
  isIframeSupported: boolean;
  displayHost: string;
}
