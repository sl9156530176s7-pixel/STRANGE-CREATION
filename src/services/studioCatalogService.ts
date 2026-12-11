import { doc, onSnapshot, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';

export type StudioAppCategory = 'game' | 'ai' | 'utility' | 'web' | 'creative';

export interface StudioAppItem {
  id: string;
  name: string;
  category: StudioAppCategory;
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
]);

const STUDIO_APPS_LOCAL_KEY = 'strange_creation_studio_apps_v1';
const CONFIG_COLLECTION = 'siteConfig';
const CONFIG_DOC_ID = 'studioApps';

export const DEFAULT_STUDIO_APPS: StudioAppItem[] = [
  {
    id: 'curse_of_kalapur',
    name: 'The Curse of Kalapur',
    category: 'game',
    tagline: '3D Survival Horror Escape',
    description:
      'Explore the four-floor haunted Kalapur Haveli, evade Tatya Vinchu and the Kalapur Ghost, shelter inside the Puja Shrine, and unlock 4 escape routes.',
    appUrl: '#play-kalapur',
    pwaDownloadUrl: '#install-kalapur',
    platformLabel: 'Android, iOS & PC',
    featured: true,
  },
  {
    id: 'strange_11',
    name: 'STRANGE 11',
    category: 'ai',
    tagline: 'Next-Gen Personal AI Assistant',
    description:
      'Beyond Commands. Beyond Intelligence — instant browser personal AI assistant by Strange Creation built for fast everyday workflows with no setup required.',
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

export function formatCategoryLabel(category: StudioAppCategory): string {
  switch (category) {
    case 'ai':
      return 'AI Assistant';
    case 'game':
      return '3D / Web Game';
    case 'utility':
      return 'Utility & Tool';
    case 'creative':
      return 'Creative Studio';
    case 'web':
    default:
      return 'Web App';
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

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return 0;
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
    const rawDownload = typeof rec.pwaDownloadUrl === 'string' ? rec.pwaDownloadUrl.trim().slice(0, 400) : '';
    const rawId = typeof rec.id === 'string' ? rec.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
    cleaned.push({
      id: (rawId || `app_${i + 1}`).slice(0, 40),
      name,
      category,
      tagline: typeof rec.tagline === 'string' ? rec.tagline.trim().slice(0, 100) : '',
      description: typeof rec.description === 'string' ? rec.description.trim().slice(0, 280) : '',
      appUrl,
      pwaDownloadUrl: isSafeOptionalAppUrl(rawDownload) ? rawDownload : '',
      platformLabel:
        typeof rec.platformLabel === 'string' && rec.platformLabel.trim()
          ? rec.platformLabel.trim().slice(0, 60)
          : 'Web, Android & PC',
      featured: Boolean(rec.featured),
    });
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
    throw new Error('Strange Creation catalog supports up to 12 apps.');
  }

  const apps: StudioAppItem[] = [];
  for (let i = 0; i < appsInput.length; i++) {
    const item = appsInput[i];
    const name = item.name.trim().slice(0, 60);
    const appUrl = item.appUrl.trim().slice(0, 400);
    const pwaDownloadUrl = item.pwaDownloadUrl.trim().slice(0, 400);
    if (!name) {
      throw new Error(`App #${i + 1} needs a name.`);
    }
    if (!isSafeAppUrl(appUrl)) {
      throw new Error(`App "${name}" link must start with https://, http://, /, or #`);
    }
    if (pwaDownloadUrl && !isSafeOptionalAppUrl(pwaDownloadUrl)) {
      throw new Error(`PWA/Download link for "${name}" must start with https://, http://, /, or #`);
    }
    apps.push({
      id: (item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') || `app_${i + 1}`).slice(0, 40),
      name,
      category: VALID_CATEGORIES.has(item.category) ? item.category : 'web',
      tagline: item.tagline.trim().slice(0, 100),
      description: item.description.trim().slice(0, 280),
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
