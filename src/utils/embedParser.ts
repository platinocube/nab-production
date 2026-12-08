import { AspectMode, ParsedEmbedResult, PlatformType } from '../types/portfolio';

export function detectPlatform(rawUrl: string): PlatformType {
  const url = rawUrl.trim().toLowerCase();
  if (!url) return 'other';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('instagram.com') || url.includes('instagr.am')) return 'instagram';
  if (url.includes('canva.com')) return 'canva';
  if (url.includes('facebook.com') || url.includes('fb.watch') || url.includes('fb.com')) {
    return 'facebook';
  }
  if (url.includes('vimeo.com')) return 'vimeo';
  if (url.includes('drive.google.com') || url.includes('docs.google.com/uc')) return 'gdrive';
  if (/\.(jpg|jpeg|png|webp|avif|gif)(\?.*)?$/i.test(url) || url.startsWith('data:image/')) {
    return 'image';
  }
  return 'other';
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = url.match(regex);
    if (match?.[1]) return match[1];
  }
  return null;
}

function extractInstagramEmbed(url: string): { embedUrl: string; isReel: boolean } | null {
  const match = url.match(/instagram\.com\/(p|reel|reels|tv)\/([a-zA-Z0-9_-]+)/i);
  if (!match) return null;
  const kind = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase();
  const code = match[2];
  return {
    embedUrl: `https://www.instagram.com/${kind}/${code}/embed/captioned/`,
    isReel: kind === 'reel',
  };
}

function extractCanvaEmbed(url: string): string {
  try {
    const parsed = new URL(url);
    // Normalize /edit or /watch to /view and append ?embed
    const cleanPath = parsed.pathname.replace(/\/(edit|watch|present)\/?$/i, '/view');
    const base = `${parsed.origin}${cleanPath}`;
    return `${base}?embed`;
  } catch {
    return url.includes('?') ? `${url}&embed` : `${url}?embed`;
  }
}

function extractFacebookEmbed(url: string): { embedUrl: string; isVideo: boolean } {
  const lower = url.toLowerCase();
  const isVideo =
    lower.includes('/videos/') ||
    lower.includes('/reel/') ||
    lower.includes('fb.watch') ||
    lower.includes('/watch');
  const encoded = encodeURIComponent(url);
  if (isVideo) {
    return {
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&width=720`,
      isVideo: true,
    };
  }
  return {
    embedUrl: `https://www.facebook.com/plugins/post.php?href=${encoded}&show_text=true&width=500`,
    isVideo: false,
  };
}

function extractVimeoId(url: string): string | null {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match?.[1] ?? null;
}

export function extractDriveId(url: string): string | null {
  const match =
    url.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  return match?.[1] ?? null;
}

// Drive's thumbnail endpoint serves the image itself (file must be shared "Anyone with the link").
export function driveImageUrl(id: string, width = 1600): string {
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;
}

export function parseEmbedUrl(rawUrl: string): ParsedEmbedResult {
  const trimmed = rawUrl.trim();
  const platform = detectPlatform(trimmed);

  let displayHost = 'External Link';
  try {
    if (!trimmed.startsWith('data:')) {
      displayHost = new URL(trimmed).hostname.replace(/^www\./, '');
    } else {
      displayHost = 'Uploaded Image';
    }
  } catch {
    displayHost = 'Custom Link';
  }

  if (platform === 'youtube') {
    const id = extractYouTubeId(trimmed);
    const isShorts = trimmed.toLowerCase().includes('/shorts/');
    return {
      platform,
      embedUrl: id
        ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`
        : trimmed,
      thumbnailUrl: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '',
      suggestedAspect: isShorts ? '9/16' : '16/9',
      isIframeSupported: Boolean(id),
      displayHost,
    };
  }

  if (platform === 'instagram') {
    const ig = extractInstagramEmbed(trimmed);
    return {
      platform,
      embedUrl: ig ? ig.embedUrl : trimmed,
      thumbnailUrl: '',
      suggestedAspect: ig?.isReel ? '9/16' : '4/5',
      isIframeSupported: Boolean(ig),
      displayHost,
    };
  }

  if (platform === 'canva') {
    const embedUrl = extractCanvaEmbed(trimmed);
    return {
      platform,
      embedUrl,
      thumbnailUrl: '',
      suggestedAspect: '16/9',
      isIframeSupported: true,
      displayHost,
    };
  }

  if (platform === 'facebook') {
    const fb = extractFacebookEmbed(trimmed);
    const isReel = trimmed.toLowerCase().includes('/reel/');
    const suggestedAspect: AspectMode = isReel ? '9/16' : fb.isVideo ? '16/9' : '4/5';
    return {
      platform,
      embedUrl: fb.embedUrl,
      thumbnailUrl: '',
      suggestedAspect,
      isIframeSupported: true,
      displayHost,
    };
  }

  if (platform === 'vimeo') {
    const id = extractVimeoId(trimmed);
    return {
      platform,
      embedUrl: id ? `https://player.vimeo.com/video/${id}` : trimmed,
      thumbnailUrl: '',
      suggestedAspect: '16/9',
      isIframeSupported: Boolean(id),
      displayHost,
    };
  }

  if (platform === 'gdrive') {
    const id = extractDriveId(trimmed);
    return {
      platform,
      embedUrl: id ? `https://drive.google.com/file/d/${id}/preview` : trimmed,
      thumbnailUrl: id ? driveImageUrl(id) : '',
      suggestedAspect: '4/5',
      isIframeSupported: Boolean(id),
      displayHost,
    };
  }

  if (platform === 'image') {
    return {
      platform,
      embedUrl: trimmed,
      thumbnailUrl: trimmed,
      suggestedAspect: '4/5',
      isIframeSupported: false,
      displayHost,
    };
  }

  return {
    platform,
    embedUrl: trimmed,
    thumbnailUrl: '',
    suggestedAspect: '16/9',
    isIframeSupported: true,
    displayHost,
  };
}

export const PLATFORM_META: Record<
  PlatformType,
  { label: string; color: string; bg: string; border: string }
> = {
  youtube: {
    label: 'YouTube',
    color: '#FF4E45',
    bg: 'rgba(255, 78, 69, 0.14)',
    border: 'rgba(255, 78, 69, 0.38)',
  },
  instagram: {
    label: 'Instagram',
    color: '#E86A92',
    bg: 'rgba(232, 106, 146, 0.14)',
    border: 'rgba(232, 106, 146, 0.38)',
  },
  canva: {
    label: 'Canva',
    color: '#4FD1C5',
    bg: 'rgba(79, 209, 197, 0.14)',
    border: 'rgba(79, 209, 197, 0.38)',
  },
  facebook: {
    label: 'Facebook',
    color: '#5B9BFF',
    bg: 'rgba(91, 155, 255, 0.14)',
    border: 'rgba(91, 155, 255, 0.38)',
  },
  vimeo: {
    label: 'Vimeo',
    color: '#59B7D9',
    bg: 'rgba(89, 183, 217, 0.14)',
    border: 'rgba(89, 183, 217, 0.38)',
  },
  gdrive: {
    label: 'Google Drive',
    color: '#34A853',
    bg: 'rgba(52, 168, 83, 0.14)',
    border: 'rgba(52, 168, 83, 0.38)',
  },
  'video-file': {
    label: 'Video Upload',
    color: '#D4B98A',
    bg: 'rgba(212, 185, 138, 0.14)',
    border: 'rgba(212, 185, 138, 0.38)',
  },
  image: {
    label: 'Photography',
    color: '#D4B98A',
    bg: 'rgba(212, 185, 138, 0.14)',
    border: 'rgba(212, 185, 138, 0.38)',
  },
  other: {
    label: 'External Embed',
    color: '#CBD5E1',
    bg: 'rgba(203, 213, 225, 0.12)',
    border: 'rgba(203, 213, 225, 0.3)',
  },
};
