import { doc, onSnapshot, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';

export type StudioAppCategory = 'game' | 'ai' | 'utility' | 'web' | 'creative' | 'experimental';
export type StudioAppStatus = 'published' | 'coming_soon' | 'in_development';

export interface StudioAppItem {
  id: string;
  name: string;
  category: StudioAppCategory;
  categoryLabel: string;
  status: StudioAppStatus;
  developer: string;
  founder: string;
  thumbnailUrl: string;
  features: string[];
  tagline: string;
  description: string;
  appUrl: string;
  pwaDownloadUrl: string;
  platformLabel: string;
  featured: boolean;
}

export interface StudioAppsConfig {
  apps: StudioAppItem[];
  updatedAtMs: number;
}

const VALID_CATEGORIES: ReadonlySet<StudioAppCategory> = new Set([
  'game',
  'ai',
  'utility',
  'web',
  'creative',
  'experimental',
]);

const VALID_STATUSES: ReadonlySet<StudioAppStatus> = new Set([
  'published',
  'coming_soon',
  'in_development',
]);

const STUDIO_APPS_LOCAL_KEY = 'strange_creation_studio_apps_v2';
const CONFIG_COLLECTION = 'siteConfig';
const CONFIG_DOC_ID = 'studioApps';

export const DEFAULT_STUDIO_APPS: StudioAppItem[] = [
  {
    id: 'curse_of_kalapur',
    name: 'THE CURSE OF KALAPUR',
    category: 'game',
    categoryLabel: 'Horror Game',
    status: 'published',
    developer: 'STRANGE CREATION',
    founder: 'Soham Dnyaneshwar Lokhande',
    thumbnailUrl: '',
    features: [
      'Four-floor interactive 3D haunted Kalapur Haveli exploration',
      'Dual antagonists: Tatya Vinchu & Kalapur Ghost with 1-Ghost or 2-Ghost modes',
      'Sacred Puja Shrine protection zone & desk drawer key mechanics',
      'Four distinct escape endings: Courtyard Gate, Mumbai Bus, River Boat & UFO',
      'Playable instantly in browser or offline via PWA on Android, iOS & PC',
    ],
    tagline: '3D Survival Horror Experience',
    description:
      'Enter the four-floor haunted Kalapur Haveli, evade Tatya Vinchu and the Kalapur Ghost, seek protection inside the Sacred Puja Shrine, and unlock four distinct escape routes in this real-time 3D browser horror game.',
    appUrl: '#play-kalapur',
    pwaDownloadUrl: '#install-kalapur',
    platformLabel: 'Web, Android, iOS & PC',
    featured: true,
  },
  {
    id: 'strange_11',
    name: 'STRANGE 11 AI',
    category: 'ai',
    categoryLabel: 'Artificial Intelligence Application',
    status: 'published',
    developer: 'STRANGE CREATION',
    founder: 'Soham Dnyaneshwar Lokhande',
    thumbnailUrl: '',
    features: [
      'Instant personal Artificial Intelligence assistant directly in your browser',
      'Clean, responsive interface crafted for rapid everyday workflows',
      'Zero complex setup or third-party installers required',
      'Cross-device support across mobile browsers and desktop workstations',
      'Installable as a lightweight Progressive Web App (PWA)',
    ],
    tagline: 'Beyond Commands. Beyond Intelligence.',
    description:
      'Official personal Artificial Intelligence web application built by Strange Creation for rapid everyday assistance, smart productivity workflows, and frictionless access across mobile and desktop.',
    appUrl: 'https://sl9156530176s7-pixel.github.io/strange-11/',
    pwaDownloadUrl: 'https://sl9156530176s7-pixel.github.io/strange-11/',
    platformLabel: 'Web & Mobile Browser',
    featured: true,
  },
];

export const DEFAULT_STUDIO_APPS_CONFIG: StudioAppsConfig = {
  apps: DEFAULT_STUDIO_APPS,
  updatedAtMs: 0,
};

export function formatCategoryLabel(category: StudioAppCategory, customLabel?: string): string {
  if (customLabel && customLabel.trim()) return customLabel.trim();
  switch (category) {
    case 'ai':
      return 'Artificial Intelligence Application';
    case 'game':
      return 'Horror / 3D Game';
    case 'utility':
      return 'Application & Utility';
    case 'creative':
      return 'Creative Application';
    case 'experimental':
      return 'Experimental Project';
    case 'web':
    default:
      return 'Website & Web App';
  }
}

export function formatStatusLabel(status: StudioAppStatus): string {
  switch (status) {
    case 'published':
      return 'PUBLISHED';
    case 'coming_soon':
      return 'Coming Soon';
    case 'in_development':
      return 'In Development';
    default:
      return 'PUBLISHED';
  }
}

export function isSafeAppUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return /^(https?:\/\/|\/|#).+/i.test(trimmed);
}

export function isSafeOptionalAppUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^(https?:\/\/|\/|#).+/i.test(trimmed);
}

export function isSafeThumbnailUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > 70000) return false;
  return /^(https?:\/\/|\/|data:image\/(jpeg|jpg|png|webp);base64,).+/i.test(trimmed);
}

export function guessAppNameFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    const parts = parsed.pathname.split('/').filter(Boolean);
    const slug = parts[parts.length - 1] || parsed.hostname.replace(/^www\./, '').split('.')[0] || '';
    const cleaned = slug
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return '';
    return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase()).slice(0, 60);
  } catch {
    return '';
  }
}

/**
 * Compresses a user-selected image file into a compact JPEG data URL (< 60 KB)
 * so project thumbnails & logos persist cleanly in Firestore without document bloat.
 */
export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxW = 640;
        const maxH = 360;
        let width = img.width;
        let height = img.height;
        const scale = Math.min(1, maxW / Math.max(1, width), maxH / Math.max(1, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas unavailable for image processing.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 65000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 69000) {
          reject(new Error('Image is still too large after compression. Try a smaller file.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return 0;
}

function enrichDefaultMetadata(item: StudioAppItem): StudioAppItem {
  const match = DEFAULT_STUDIO_APPS.find((def) => def.id === item.id);
  if (!match) return item;
  return {
    ...item,
    categoryLabel: item.categoryLabel || match.categoryLabel,
    status: item.status || match.status,
    developer: item.developer || match.developer,
    founder: item.founder || match.founder,
    features: item.features.length > 0 ? item.features : match.features,
  };
}

function sanitizeStudioApps(raw: unknown): StudioAppItem[] {
  if (!Array.isArray(raw)) return DEFAULT_STUDIO_APPS;
  const cleaned: StudioAppItem[] = [];
  for (let i = 0; i < Math.min(raw.length, 12); i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = typeof rec.name === 'string' ? rec.name.trim().slice(0, 60) : '';
    const appUrl = typeof rec.appUrl === 'string' ? rec.appUrl.trim().slice(0, 400) : '';
    if (!name || !isSafeAppUrl(appUrl)) continue;

    const rawCat = typeof rec.category === 'string' ? (rec.category as StudioAppCategory) : 'web';
    const category: StudioAppCategory = VALID_CATEGORIES.has(rawCat) ? rawCat : 'web';

    const rawStatus = typeof rec.status === 'string' ? (rec.status as StudioAppStatus) : 'published';
    const status: StudioAppStatus = VALID_STATUSES.has(rawStatus) ? rawStatus : 'published';

    const rawDownload = typeof rec.pwaDownloadUrl === 'string' ? rec.pwaDownloadUrl.trim().slice(0, 400) : '';
    const rawThumb = typeof rec.thumbnailUrl === 'string' ? rec.thumbnailUrl.trim() : '';
    const rawId = typeof rec.id === 'string' ? rec.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';

    const rawFeatures = Array.isArray(rec.features)
      ? rec.features
          .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
          .map((f) => f.trim().slice(0, 140))
          .slice(0, 8)
      : [];

    const hydrated = enrichDefaultMetadata({
      id: (rawId || `app_${i + 1}`).slice(0, 40),
      name,
      category,
      categoryLabel:
        typeof rec.categoryLabel === 'string' && rec.categoryLabel.trim()
          ? rec.categoryLabel.trim().slice(0, 60)
          : formatCategoryLabel(category),
      status,
      developer:
        typeof rec.developer === 'string' && rec.developer.trim()
          ? rec.developer.trim().slice(0, 60)
          : 'STRANGE CREATION',
      founder:
        typeof rec.founder === 'string' && rec.founder.trim()
          ? rec.founder.trim().slice(0, 80)
          : 'Soham Dnyaneshwar Lokhande',
      thumbnailUrl: isSafeThumbnailUrl(rawThumb) ? rawThumb : '',
      features: rawFeatures,
      tagline: typeof rec.tagline === 'string' ? rec.tagline.trim().slice(0, 100) : '',
      description: typeof rec.description === 'string' ? rec.description.trim().slice(0, 360) : '',
      appUrl,
      pwaDownloadUrl: isSafeOptionalAppUrl(rawDownload) ? rawDownload : '',
      platformLabel:
        typeof rec.platformLabel === 'string' && rec.platformLabel.trim()
          ? rec.platformLabel.trim().slice(0, 60)
          : 'Web, Android & PC',
      featured: rec.featured !== undefined ? Boolean(rec.featured) : true,
    });
    cleaned.push(hydrated);
  }
  return cleaned.length > 0 ? cleaned : DEFAULT_STUDIO_APPS;
}

export function loadCachedStudioAppsConfig(): StudioAppsConfig {
  try {
    const raw = localStorage.getItem(STUDIO_APPS_LOCAL_KEY);
    if (!raw) return DEFAULT_STUDIO_APPS_CONFIG;
    const parsed = JSON.parse(raw) as Partial<StudioAppsConfig>;
    return {
      apps: sanitizeStudioApps(parsed.apps),
      updatedAtMs: typeof parsed.updatedAtMs === 'number' ? parsed.updatedAtMs : 0,
    };
  } catch {
    return DEFAULT_STUDIO_APPS_CONFIG;
  }
}

function cacheStudioAppsLocally(cfg: StudioAppsConfig): void {
  try {
    localStorage.setItem(STUDIO_APPS_LOCAL_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeStudioAppsConfig(
  onData: (config: StudioAppsConfig) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `${CONFIG_COLLECTION}/${CONFIG_DOC_ID}`;
  const ref = doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(loadCachedStudioAppsConfig());
        return;
      }
      const data = snap.data();
      const next: StudioAppsConfig = {
        apps: sanitizeStudioApps(data.apps),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
      cacheStudioAppsLocally(next);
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

export async function saveStudioAppsConfig(appsInput: StudioAppItem[]): Promise<StudioAppsConfig> {
  if (appsInput.length > 12) {
    throw new Error('Strange Creation catalog supports up to 12 projects.');
  }

  const apps: StudioAppItem[] = [];
  for (let i = 0; i < appsInput.length; i++) {
    const item = appsInput[i];
    const name = item.name.trim().slice(0, 60);
    const appUrl = item.appUrl.trim().slice(0, 400);
    const pwaDownloadUrl = item.pwaDownloadUrl.trim().slice(0, 400);
    const thumbnailUrl = (item.thumbnailUrl || '').trim();
    if (!name) {
      throw new Error(`Project #${i + 1} needs a name.`);
    }
    if (!isSafeAppUrl(appUrl)) {
      throw new Error(`Project "${name}" link must start with https://, http://, /, or #`);
    }
    if (pwaDownloadUrl && !isSafeOptionalAppUrl(pwaDownloadUrl)) {
      throw new Error(`PWA/Download link for "${name}" must start with https://, http://, /, or #`);
    }
    if (thumbnailUrl && !isSafeThumbnailUrl(thumbnailUrl)) {
      throw new Error(`Thumbnail image for "${name}" must be a valid URL or compressed upload (under 65 KB).`);
    }

    const category = VALID_CATEGORIES.has(item.category) ? item.category : 'web';
    const status = VALID_STATUSES.has(item.status) ? item.status : 'published';
    const features = Array.isArray(item.features)
      ? item.features
          .map((f) => f.trim().slice(0, 140))
          .filter(Boolean)
          .slice(0, 8)
      : [];

    apps.push({
      id: (item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') || `app_${i + 1}`).slice(0, 40),
      name,
      category,
      categoryLabel: (item.categoryLabel?.trim() || formatCategoryLabel(category)).slice(0, 60),
      status,
      developer: (item.developer?.trim() || 'STRANGE CREATION').slice(0, 60),
      founder: (item.founder?.trim() || 'Soham Dnyaneshwar Lokhande').slice(0, 80),
      thumbnailUrl,
      features,
      tagline: item.tagline.trim().slice(0, 100),
      description: item.description.trim().slice(0, 360),
      appUrl,
      pwaDownloadUrl,
      platformLabel: (item.platformLabel.trim() || 'Web, Android & PC').slice(0, 60),
      featured: Boolean(item.featured),
    });
  }

  const payload = {
    apps,
    updatedAt: serverTimestamp(),
  };

  const localResult: StudioAppsConfig = {
    apps,
    updatedAtMs: Date.now(),
  };
  cacheStudioAppsLocally(localResult);

  const path = `${CONFIG_COLLECTION}/${CONFIG_DOC_ID}`;
  try {
    await setDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return localResult;
}
