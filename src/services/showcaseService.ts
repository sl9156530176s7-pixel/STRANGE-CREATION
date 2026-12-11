import { doc, onSnapshot, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';

export type BioLinkIcon =
  | 'youtube'
  | 'instagram'
  | 'game'
  | 'trailer'
  | 'download'
  | 'github'
  | 'link';

export interface BioLinkItem {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  icon: BioLinkIcon;
}

export interface ShowcaseConfig {
  trailerVideoUrl: string;
  trailerTitle: string;
  trailerCaption: string;
  bioHeading: string;
  bioHandle: string;
  bioTagline: string;
  bioLinks: BioLinkItem[];
  updatedAtMs: number;
}

const VALID_ICONS: ReadonlySet<BioLinkIcon> = new Set([
  'youtube',
  'instagram',
  'game',
  'trailer',
  'download',
  'github',
  'link',
]);

const SHOWCASE_LOCAL_KEY = 'kalapur_showcase_config_v1';
const CONFIG_COLLECTION = 'siteConfig';
const CONFIG_DOC_ID = 'showcase';

export const DEFAULT_BIO_LINKS: BioLinkItem[] = [
  {
    id: 'play_kalapur',
    label: 'Play The Curse of Kalapur',
    subtitle: 'Enter the 4-floor haunted haveli in 3D right now',
    url: '#play-game',
    icon: 'game',
  },
  {
    id: 'strange_11_ai',
    label: 'STRANGE 11 — Personal AI Assistant',
    subtitle: 'Beyond Commands. Beyond Intelligence — Open Web App',
    url: 'https://sl9156530176s7-pixel.github.io/strange-11/',
    icon: 'link',
  },
  {
    id: 'install_kalapur',
    label: 'Install Free Game App',
    subtitle: 'Add to Android, iPhone or PC — plays offline too',
    url: '#install-app',
    icon: 'download',
  },
  {
    id: 'watch_trailer',
    label: 'Watch Official Game Trailer',
    subtitle: 'Preview Tatya Vinchu, Kalapur Ghost & 4 Escapes',
    url: '#trailer',
    icon: 'trailer',
  },
  {
    id: 'youtube_channel',
    label: 'YouTube — MR STRANGE 1229',
    subtitle: 'Official devlogs, horror shorts & game trailers',
    url: 'https://www.youtube.com/@MRSTRANGE1229',
    icon: 'youtube',
  },
  {
    id: 'github_support',
    label: 'Strange Creation Support & Releases',
    subtitle: 'Report bugs, request features & track updates',
    url: 'https://github.com/sl9156530176s7-pixel/STRANGE-CREATION-installer',
    icon: 'github',
  },
];

export const DEFAULT_SHOWCASE_CONFIG: ShowcaseConfig = {
  trailerVideoUrl: '',
  trailerTitle: 'Strange Creation — Featured Showcase & Trailer',
  trailerCaption:
    'Preview The Curse of Kalapur 3D corridors, Tatya Vinchu & Kalapur Ghost encounters, sacred Puja Shrine protection, and our latest studio releases.',
  bioHeading: 'STRANGE CREATION — Link in Bio',
  bioHandle: '@MRSTRANGE1229',
  bioTagline:
    'Creator: Soham Dnyaneshwar Lokhande • Official hub for STRANGE 11 AI, The Curse of Kalapur 3D, apps, trailers & socials.',
  bioLinks: DEFAULT_BIO_LINKS,
  updatedAtMs: 0,
};

export function isSafeLinkUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return /^(https?:\/\/|\/|#).+/i.test(trimmed);
}

export function isSafeTrailerUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^(https?:\/\/|\/).+/i.test(trimmed);
}

export type ParsedTrailerSource =
  | { type: 'youtube'; embedUrl: string; videoId: string }
  | { type: 'video'; src: string }
  | { type: 'builtin' };

export function parseTrailerVideoUrl(raw: string): ParsedTrailerSource {
  const url = raw.trim();
  if (!url) return { type: 'builtin' };

  if (url.startsWith('blob:')) {
    return { type: 'video', src: url };
  }

  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'https://example.com');
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          type: 'youtube',
          videoId: id,
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      let id = parsed.searchParams.get('v') || '';
      if (!id && parsed.pathname.startsWith('/shorts/')) {
        id = parsed.pathname.split('/')[2] || '';
      } else if (!id && parsed.pathname.startsWith('/embed/')) {
        id = parsed.pathname.split('/')[2] || '';
      } else if (!id && parsed.pathname.startsWith('/live/')) {
        id = parsed.pathname.split('/')[2] || '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          type: 'youtube',
          videoId: id,
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
        };
      }
    }
  } catch {
    // Fallback below
  }

  if (isSafeTrailerUrl(url)) {
    return { type: 'video', src: url };
  }
  return { type: 'builtin' };
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return 0;
}

function sanitizeLinks(raw: unknown): BioLinkItem[] {
  if (!Array.isArray(raw)) return DEFAULT_BIO_LINKS;
  const cleaned: BioLinkItem[] = [];
  for (let i = 0; i < Math.min(raw.length, 8); i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const label = typeof rec.label === 'string' ? rec.label.trim().slice(0, 60) : '';
    const url = typeof rec.url === 'string' ? rec.url.trim().slice(0, 400) : '';
    if (!label || !isSafeLinkUrl(url)) continue;
    const rawIcon = typeof rec.icon === 'string' ? (rec.icon as BioLinkIcon) : 'link';
    const icon: BioLinkIcon = VALID_ICONS.has(rawIcon) ? rawIcon : 'link';
    const rawId = typeof rec.id === 'string' ? rec.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
    cleaned.push({
      id: (rawId || `link_${i + 1}`).slice(0, 40),
      label,
      subtitle: typeof rec.subtitle === 'string' ? rec.subtitle.trim().slice(0, 100) : '',
      url,
      icon,
    });
  }
  return cleaned.length > 0 ? cleaned : DEFAULT_BIO_LINKS;
}

export function loadCachedShowcaseConfig(): ShowcaseConfig {
  try {
    const raw = localStorage.getItem(SHOWCASE_LOCAL_KEY);
    if (!raw) return DEFAULT_SHOWCASE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ShowcaseConfig>;
    return {
      trailerVideoUrl:
        typeof parsed.trailerVideoUrl === 'string' && isSafeTrailerUrl(parsed.trailerVideoUrl)
          ? parsed.trailerVideoUrl.trim().slice(0, 400)
          : DEFAULT_SHOWCASE_CONFIG.trailerVideoUrl,
      trailerTitle:
        typeof parsed.trailerTitle === 'string' && parsed.trailerTitle.trim()
          ? parsed.trailerTitle.trim().slice(0, 100)
          : DEFAULT_SHOWCASE_CONFIG.trailerTitle,
      trailerCaption:
        typeof parsed.trailerCaption === 'string'
          ? parsed.trailerCaption.trim().slice(0, 240)
          : DEFAULT_SHOWCASE_CONFIG.trailerCaption,
      bioHeading:
        typeof parsed.bioHeading === 'string' && parsed.bioHeading.trim()
          ? parsed.bioHeading.trim().slice(0, 80)
          : DEFAULT_SHOWCASE_CONFIG.bioHeading,
      bioHandle:
        typeof parsed.bioHandle === 'string' && parsed.bioHandle.trim()
          ? parsed.bioHandle.trim().slice(0, 48)
          : DEFAULT_SHOWCASE_CONFIG.bioHandle,
      bioTagline:
        typeof parsed.bioTagline === 'string'
          ? parsed.bioTagline.trim().slice(0, 200)
          : DEFAULT_SHOWCASE_CONFIG.bioTagline,
      bioLinks: sanitizeLinks(parsed.bioLinks),
      updatedAtMs: typeof parsed.updatedAtMs === 'number' ? parsed.updatedAtMs : 0,
    };
  } catch {
    return DEFAULT_SHOWCASE_CONFIG;
  }
}

function cacheShowcaseLocally(cfg: ShowcaseConfig): void {
  try {
    localStorage.setItem(SHOWCASE_LOCAL_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeShowcaseConfig(
  onData: (config: ShowcaseConfig) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `${CONFIG_COLLECTION}/${CONFIG_DOC_ID}`;
  const ref = doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(loadCachedShowcaseConfig());
        return;
      }
      const data = snap.data();
      const next: ShowcaseConfig = {
        trailerVideoUrl:
          typeof data.trailerVideoUrl === 'string' && isSafeTrailerUrl(data.trailerVideoUrl)
            ? data.trailerVideoUrl.trim().slice(0, 400)
            : '',
        trailerTitle:
          typeof data.trailerTitle === 'string' && data.trailerTitle.trim()
            ? data.trailerTitle.trim().slice(0, 100)
            : DEFAULT_SHOWCASE_CONFIG.trailerTitle,
        trailerCaption:
          typeof data.trailerCaption === 'string'
            ? data.trailerCaption.trim().slice(0, 240)
            : DEFAULT_SHOWCASE_CONFIG.trailerCaption,
        bioHeading:
          typeof data.bioHeading === 'string' && data.bioHeading.trim()
            ? data.bioHeading.trim().slice(0, 80)
            : DEFAULT_SHOWCASE_CONFIG.bioHeading,
        bioHandle:
          typeof data.bioHandle === 'string' && data.bioHandle.trim()
            ? data.bioHandle.trim().slice(0, 48)
            : DEFAULT_SHOWCASE_CONFIG.bioHandle,
        bioTagline:
          typeof data.bioTagline === 'string'
            ? data.bioTagline.trim().slice(0, 200)
            : DEFAULT_SHOWCASE_CONFIG.bioTagline,
        bioLinks: sanitizeLinks(data.bioLinks),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
      cacheShowcaseLocally(next);
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export interface SaveShowcaseInput {
  trailerVideoUrl: string;
  trailerTitle: string;
  trailerCaption: string;
  bioHeading: string;
  bioHandle: string;
  bioTagline: string;
  bioLinks: BioLinkItem[];
}

export async function saveShowcaseConfig(input: SaveShowcaseInput): Promise<ShowcaseConfig> {
  const trailerVideoUrl = input.trailerVideoUrl.trim().slice(0, 400);
  if (trailerVideoUrl && !isSafeTrailerUrl(trailerVideoUrl)) {
    throw new Error('Trailer video URL must start with https://, http://, or /');
  }
  const trailerTitle = (input.trailerTitle.trim() || DEFAULT_SHOWCASE_CONFIG.trailerTitle).slice(0, 100);
  const trailerCaption = input.trailerCaption.trim().slice(0, 240);
  const bioHeading = (input.bioHeading.trim() || DEFAULT_SHOWCASE_CONFIG.bioHeading).slice(0, 80);
  const bioHandle = (input.bioHandle.trim() || DEFAULT_SHOWCASE_CONFIG.bioHandle).slice(0, 48);
  const bioTagline = input.bioTagline.trim().slice(0, 200);

  if (input.bioLinks.length > 8) {
    throw new Error('Link in Bio supports up to 8 links.');
  }

  const bioLinks: BioLinkItem[] = [];
  for (let i = 0; i < input.bioLinks.length; i++) {
    const item = input.bioLinks[i];
    const label = item.label.trim().slice(0, 60);
    const url = item.url.trim().slice(0, 400);
    if (!label) {
      throw new Error(`Bio Link #${i + 1} needs a label.`);
    }
    if (!isSafeLinkUrl(url)) {
      throw new Error(`Bio Link "${label}" must use https://, http://, /, or #`);
    }
    bioLinks.push({
      id: (item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') || `link_${i + 1}`).slice(0, 40),
      label,
      subtitle: item.subtitle.trim().slice(0, 100),
      url,
      icon: VALID_ICONS.has(item.icon) ? item.icon : 'link',
    });
  }

  const payload = {
    trailerVideoUrl,
    trailerTitle,
    trailerCaption,
    bioHeading,
    bioHandle,
    bioTagline,
    bioLinks,
    updatedAt: serverTimestamp(),
  };

  const localResult: ShowcaseConfig = {
    trailerVideoUrl,
    trailerTitle,
    trailerCaption,
    bioHeading,
    bioHandle,
    bioTagline,
    bioLinks,
    updatedAtMs: Date.now(),
  };
  cacheShowcaseLocally(localResult);

  const path = `${CONFIG_COLLECTION}/${CONFIG_DOC_ID}`;
  try {
    await setDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return localResult;
}
