import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { db, KALAPUR_APP_ID, OperationType, handleFirestoreError } from '../firebase';
import { GAME_VERSION } from '../game/version';

function detectStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const displayStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches;
  const iosStandalone = Boolean((navigator as { standalone?: boolean }).standalone);
  const launchedFromShortcut = new URLSearchParams(window.location.search).get('source') === 'pwa';
  return displayStandalone || iosStandalone || launchedFromShortcut;
}

export type DevicePlatform = 'android' | 'ios' | 'desktop' | 'other';
export type InstallEventType =
  | 'pwa_installed'
  | 'install_prompt_accepted'
  | 'install_guide_opened'
  | 'standalone_launch';

export type LiveScreen = 'website' | 'menu' | 'playing' | 'ending';

export interface DownloadEventRecord {
  id: string;
  appId: string;
  deviceClientId: string;
  platform: DevicePlatform;
  browser: string;
  installType: InstallEventType;
  appVersion: string;
  playerTag?: string;
  createdAtMs: number;
}

export interface PlayerRatingRecord {
  id: string;
  appId: string;
  deviceClientId: string;
  stars: number;
  comment: string;
  playerTag?: string;
  platform: DevicePlatform;
  appVersion: string;
  createdAtMs: number;
}

export interface LiveDeviceRecord {
  id: string;
  appId: string;
  deviceClientId: string;
  platform: DevicePlatform;
  browser: string;
  appVersion: string;
  currentScreen: LiveScreen;
  isInstalled: boolean;
  isStandalone: boolean;
  liked: boolean;
  gamesPlayed: number;
  escapesCount: number;
  playerTag?: string;
  firstSeenAtMs: number;
  lastSeenAtMs: number;
}

export interface SiteStatsRecord {
  appId: string;
  totalLikes: number;
  totalVisits: number;
  totalGamesStarted: number;
  totalEscapes: number;
  updatedAtMs: number;
}

export const DEFAULT_SITE_STATS: SiteStatsRecord = {
  appId: KALAPUR_APP_ID,
  totalLikes: 0,
  totalVisits: 0,
  totalGamesStarted: 0,
  totalEscapes: 0,
  updatedAtMs: 0,
};

interface LocalLiveMeta {
  isInstalled: boolean;
  liked: boolean;
  gamesPlayed: number;
  escapesCount: number;
  playerTag?: string;
}

interface QueuedTelemetryItem {
  id: string;
  kind: 'install' | 'rating';
  installType?: InstallEventType;
  stars?: number;
  comment?: string;
  playerTag?: string;
  queuedAt: number;
}

const DEVICE_ID_KEY = 'kalapur_device_id_v1';
const INSTALL_LOGGED_PREFIX = 'kalapur_install_logged_v1_';
const LIVE_META_KEY = 'kalapur_live_meta_v1';
const PENDING_QUEUE_KEY = 'kalapur_pending_telemetry_v1';

let onlineListenerRegistered = false;
let flushingQueue = false;

export function getOrCreateDeviceClientId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
    const created = `dev_${randomPart}`.slice(0, 48);
    localStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return `dev_fallback_${Date.now().toString(36)}`;
  }
}

export function detectDevicePlatform(): DevicePlatform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return 'ios';
  if (/Windows|Macintosh|Linux|CrOS/i.test(ua)) return 'desktop';
  return 'other';
}

export function detectBrowserLabel(): string {
  if (typeof navigator === 'undefined') return 'Unknown Browser';
  const ua = navigator.userAgent;
  const platform = detectDevicePlatform();
  if (/Edg\//i.test(ua)) return platform === 'android' ? 'Edge Android' : 'Microsoft Edge';
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
  if (/CriOS/i.test(ua)) return 'Chrome iOS';
  if (/FxiOS/i.test(ua)) return 'Firefox iOS';
  if (/Firefox\//i.test(ua)) return platform === 'android' ? 'Firefox Android' : 'Firefox';
  if (/Chrome\//i.test(ua)) return platform === 'android' ? 'Chrome Android' : 'Chrome Desktop';
  if (/Safari\//i.test(ua)) return platform === 'ios' ? 'Safari iOS' : 'Safari Desktop';
  return 'Web Browser';
}

function makeUniqueDocId(prefix: string, deviceClientId: string, suffix: string): string {
  const cleanSuffix = suffix.replace(/[^a-zA-Z0-9_-]/g, '_');
  const nonce = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  return `${prefix}_${deviceClientId}_${cleanSuffix}_${nonce}`.slice(0, 120);
}

function loadLocalLiveMeta(): LocalLiveMeta {
  const standaloneNow = detectStandaloneMode();
  try {
    const raw = localStorage.getItem(LIVE_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalLiveMeta>;
      return {
        isInstalled: Boolean(parsed.isInstalled) || standaloneNow,
        liked: Boolean(parsed.liked),
        gamesPlayed:
          typeof parsed.gamesPlayed === 'number' && parsed.gamesPlayed >= 0
            ? Math.min(100000, Math.floor(parsed.gamesPlayed))
            : 0,
        escapesCount:
          typeof parsed.escapesCount === 'number' && parsed.escapesCount >= 0
            ? Math.min(100000, Math.floor(parsed.escapesCount))
            : 0,
        playerTag:
          typeof parsed.playerTag === 'string' && parsed.playerTag.trim()
            ? parsed.playerTag.trim().slice(0, 40)
            : undefined,
      };
    }
  } catch {
    // Ignore storage read blocks
  }
  return {
    isInstalled: standaloneNow,
    liked: false,
    gamesPlayed: 0,
    escapesCount: 0,
  };
}

function saveLocalLiveMeta(meta: LocalLiveMeta): void {
  try {
    localStorage.setItem(LIVE_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota blocks
  }
}

export function getLocalLiked(): boolean {
  return loadLocalLiveMeta().liked;
}

export function getLocalPlayerTag(): string | undefined {
  return loadLocalLiveMeta().playerTag;
}

function readPendingQueue(): QueuedTelemetryItem[] {
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QueuedTelemetryItem[]).slice(0, 30) : [];
  } catch {
    return [];
  }
}

function writePendingQueue(items: QueuedTelemetryItem[]): void {
  try {
    localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(items.slice(-30)));
  } catch {
    // Ignore storage errors
  }
}

function enqueueTelemetry(item: Omit<QueuedTelemetryItem, 'id' | 'queuedAt'>): void {
  const existing = readPendingQueue();
  if (
    item.kind === 'install' &&
    item.installType &&
    existing.some((q) => q.kind === 'install' && q.installType === item.installType)
  ) {
    return;
  }
  existing.push({
    ...item,
    id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    queuedAt: Date.now(),
  });
  writePendingQueue(existing);
}

function isNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: string }).code;
  const message = (err as { message?: string }).message ?? '';
  return code === 'not-found' || message.includes('No document to update');
}

async function sendInstallDoc(
  installType: InstallEventType,
  playerTag?: string
): Promise<boolean> {
  const deviceClientId = getOrCreateDeviceClientId();
  const docId = makeUniqueDocId('dl', deviceClientId, installType);
  const cleanTag = playerTag?.trim().slice(0, 40);

  const payload: Record<string, unknown> = {
    appId: KALAPUR_APP_ID,
    deviceClientId,
    platform: detectDevicePlatform(),
    browser: detectBrowserLabel().slice(0, 48),
    installType,
    appVersion: GAME_VERSION.slice(0, 24),
    createdAt: serverTimestamp(),
  };
  if (cleanTag) {
    payload.playerTag = cleanTag;
  }

  try {
    await setDoc(doc(db, 'downloads', docId), payload);
    return true;
  } catch (err) {
    console.warn('Install analytics sync deferred:', `downloads/${docId}`, err);
    return false;
  }
}

async function sendRatingDoc(
  stars: number,
  comment: string,
  playerTag?: string
): Promise<boolean> {
  const deviceClientId = getOrCreateDeviceClientId();
  const safeStars = Math.max(1, Math.min(5, Math.round(stars)));
  const cleanComment = comment.trim().slice(0, 500);
  const cleanTag = playerTag?.trim().slice(0, 40);
  const docId = makeUniqueDocId('rate', deviceClientId, `${safeStars}s`);

  const payload: Record<string, unknown> = {
    appId: KALAPUR_APP_ID,
    deviceClientId,
    stars: safeStars,
    comment: cleanComment,
    platform: detectDevicePlatform(),
    appVersion: GAME_VERSION.slice(0, 24),
    createdAt: serverTimestamp(),
  };
  if (cleanTag) {
    payload.playerTag = cleanTag;
  }

  try {
    await setDoc(doc(db, 'ratings', docId), payload);
    return true;
  } catch (err) {
    console.warn('Rating cloud sync deferred:', err);
    return false;
  }
}

export async function flushPendingTelemetry(): Promise<void> {
  if (typeof window === 'undefined' || !navigator.onLine || flushingQueue) return;
  const queue = readPendingQueue();
  if (queue.length === 0) return;

  flushingQueue = true;
  try {
    const remaining: QueuedTelemetryItem[] = [];
    for (const item of queue) {
      if (item.kind === 'install' && item.installType) {
        const ok = await sendInstallDoc(item.installType, item.playerTag);
        if (ok) {
          try {
            localStorage.setItem(`${INSTALL_LOGGED_PREFIX}${item.installType}`, '1');
          } catch {
            // ignore
          }
        } else {
          remaining.push(item);
        }
      } else if (item.kind === 'rating' && typeof item.stars === 'number') {
        const ok = await sendRatingDoc(item.stars, item.comment ?? '', item.playerTag);
        if (!ok) {
          remaining.push(item);
        }
      }
    }
    writePendingQueue(remaining);
  } finally {
    flushingQueue = false;
  }
}

export function ensureTelemetrySyncListeners(): void {
  if (typeof window === 'undefined' || onlineListenerRegistered) return;
  onlineListenerRegistered = true;
  window.addEventListener('online', () => {
    void flushPendingTelemetry();
  });
  if (navigator.onLine) {
    void flushPendingTelemetry();
  }
}

/**
 * Updates live device presence, install flag, like state, and gameplay stats in `/liveDevices/{deviceClientId}`.
 */
export async function upsertLiveDeviceHeartbeat(
  currentScreen: LiveScreen,
  options?: {
    isInstalled?: boolean;
    liked?: boolean;
    playerTag?: string;
    incrementGames?: boolean;
    incrementEscapes?: boolean;
  }
): Promise<LocalLiveMeta> {
  const prev = loadLocalLiveMeta();
  const next: LocalLiveMeta = {
    isInstalled: options?.isInstalled !== undefined ? prev.isInstalled || options.isInstalled : prev.isInstalled,
    liked: options?.liked !== undefined ? options.liked : prev.liked,
    gamesPlayed: Math.min(100000, prev.gamesPlayed + (options?.incrementGames ? 1 : 0)),
    escapesCount: Math.min(100000, prev.escapesCount + (options?.incrementEscapes ? 1 : 0)),
    playerTag:
      options?.playerTag !== undefined
        ? options.playerTag.trim().slice(0, 40) || prev.playerTag
        : prev.playerTag,
  };
  saveLocalLiveMeta(next);

  if (typeof window === 'undefined' || !navigator.onLine) {
    return next;
  }

  ensureTelemetrySyncListeners();
  const deviceClientId = getOrCreateDeviceClientId();
  const ref = doc(db, 'liveDevices', deviceClientId);

  const mutableFields: Record<string, unknown> = {
    platform: detectDevicePlatform(),
    browser: detectBrowserLabel().slice(0, 48),
    appVersion: GAME_VERSION.slice(0, 24),
    currentScreen,
    isInstalled: next.isInstalled,
    isStandalone: detectStandaloneMode(),
    liked: next.liked,
    gamesPlayed: next.gamesPlayed,
    escapesCount: next.escapesCount,
    lastSeenAt: serverTimestamp(),
  };
  if (next.playerTag) {
    mutableFields.playerTag = next.playerTag;
  }

  try {
    await updateDoc(ref, mutableFields);
  } catch (err) {
    if (isNotFoundError(err)) {
      try {
        await setDoc(ref, {
          appId: KALAPUR_APP_ID,
          deviceClientId,
          ...mutableFields,
          firstSeenAt: serverTimestamp(),
        });
      } catch (createErr) {
        console.warn('Live device initial sync deferred:', createErr);
      }
    } else {
      console.warn('Live device heartbeat deferred:', err);
    }
  }

  return next;
}

/**
 * Records a privacy-safe PWA install / download / standalone open event in Firestore `downloads`.
 * Queues locally if offline and uses unique doc IDs so repeated reinstalls never hit rule collisions.
 */
export async function recordInstallEvent(
  installType: InstallEventType,
  playerTag?: string
): Promise<void> {
  if (typeof window === 'undefined') return;
  ensureTelemetrySyncListeners();

  const isConfirmedInstall =
    installType === 'pwa_installed' ||
    installType === 'install_prompt_accepted' ||
    installType === 'standalone_launch';

  if (isConfirmedInstall) {
    void upsertLiveDeviceHeartbeat(detectStandaloneMode() ? 'menu' : 'website', {
      isInstalled: true,
      playerTag,
    });
  }

  const dedupeKey = `${INSTALL_LOGGED_PREFIX}${installType}`;
  try {
    if (localStorage.getItem(dedupeKey) === '1') {
      return;
    }
  } catch {
    // Ignore storage read blocks
  }

  if (!navigator.onLine) {
    enqueueTelemetry({
      kind: 'install',
      installType,
      playerTag: playerTag?.trim().slice(0, 40),
    });
    return;
  }

  const ok = await sendInstallDoc(installType, playerTag);
  if (ok) {
    try {
      localStorage.setItem(dedupeKey, '1');
    } catch {
      // Ignore storage quota issues
    }
  } else {
    enqueueTelemetry({
      kind: 'install',
      installType,
      playerTag: playerTag?.trim().slice(0, 40),
    });
  }
}

/**
 * Records a player rating & feedback review into Firestore `ratings` (queued if offline).
 */
export async function recordPlayerRating(
  stars: number,
  comment: string,
  playerTag?: string
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  ensureTelemetrySyncListeners();

  const cleanTag = playerTag?.trim().slice(0, 40);
  if (cleanTag) {
    void upsertLiveDeviceHeartbeat(detectStandaloneMode() ? 'menu' : 'website', {
      playerTag: cleanTag,
    });
  }

  if (!navigator.onLine) {
    enqueueTelemetry({
      kind: 'rating',
      stars,
      comment: comment.trim().slice(0, 500),
      playerTag: cleanTag,
    });
    return false;
  }

  const ok = await sendRatingDoc(stars, comment, cleanTag);
  if (!ok) {
    enqueueTelemetry({
      kind: 'rating',
      stars,
      comment: comment.trim().slice(0, 500),
      playerTag: cleanTag,
    });
  }
  return ok;
}

async function applySiteStatDelta(
  field: 'totalLikes' | 'totalVisits' | 'totalGamesStarted' | 'totalEscapes',
  delta: 1 | -1
): Promise<void> {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  const statsRef = doc(db, 'siteStats', 'global');

  try {
    await updateDoc(statsRef, {
      [field]: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isNotFoundError(err) && delta > 0) {
      try {
        await setDoc(statsRef, {
          appId: KALAPUR_APP_ID,
          totalLikes: field === 'totalLikes' ? 1 : 0,
          totalVisits: field === 'totalVisits' ? 1 : 0,
          totalGamesStarted: field === 'totalGamesStarted' ? 1 : 0,
          totalEscapes: field === 'totalEscapes' ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
      } catch (createErr) {
        // Retry update once in case another visitor created the global doc simultaneously
        try {
          await updateDoc(statsRef, {
            [field]: increment(delta),
            updatedAt: serverTimestamp(),
          });
        } catch {
          console.warn('Global stats create/update deferred:', createErr);
        }
      }
    } else {
      console.warn('Global stats update deferred:', err);
    }
  }
}

export async function incrementSiteStat(
  field: 'totalVisits' | 'totalGamesStarted' | 'totalEscapes'
): Promise<void> {
  await applySiteStatDelta(field, 1);
}

/**
 * Toggles the current player's Like reaction cleanly and updates both `liveDevices` and `siteStats/global`.
 */
export async function togglePlayerLike(
  currentScreen: LiveScreen,
  playerTag?: string
): Promise<boolean> {
  const prev = loadLocalLiveMeta();
  const nextLiked = !prev.liked;
  await upsertLiveDeviceHeartbeat(currentScreen, {
    liked: nextLiked,
    playerTag,
  });
  await applySiteStatDelta('totalLikes', nextLiked ? 1 : -1);
  return nextLiked;
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return Date.now();
}

export function subscribePublicSiteStats(
  onData: (stats: SiteStatsRecord) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'siteStats/global';
  const ref = doc(db, 'siteStats', 'global');

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SITE_STATS);
        return;
      }
      const data = snap.data();
      onData({
        appId: String(data.appId ?? KALAPUR_APP_ID),
        totalLikes: typeof data.totalLikes === 'number' ? Math.max(0, data.totalLikes) : 0,
        totalVisits: typeof data.totalVisits === 'number' ? Math.max(0, data.totalVisits) : 0,
        totalGamesStarted:
          typeof data.totalGamesStarted === 'number' ? Math.max(0, data.totalGamesStarted) : 0,
        totalEscapes: typeof data.totalEscapes === 'number' ? Math.max(0, data.totalEscapes) : 0,
        updatedAtMs: timestampToMs(data.updatedAt),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeOwnerDownloads(
  onData: (rows: DownloadEventRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'downloads';
  const q = query(
    collection(db, path),
    where('appId', '==', KALAPUR_APP_ID),
    limit(1000)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: DownloadEventRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            appId: String(data.appId ?? KALAPUR_APP_ID),
            deviceClientId: String(data.deviceClientId ?? ''),
            platform: (data.platform as DevicePlatform) ?? 'other',
            browser: String(data.browser ?? 'Unknown'),
            installType: (data.installType as InstallEventType) ?? 'pwa_installed',
            appVersion: String(data.appVersion ?? ''),
            playerTag: typeof data.playerTag === 'string' ? data.playerTag : undefined,
            createdAtMs: timestampToMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeOwnerRatings(
  onData: (rows: PlayerRatingRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'ratings';
  const q = query(
    collection(db, path),
    where('appId', '==', KALAPUR_APP_ID),
    limit(1000)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: PlayerRatingRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            appId: String(data.appId ?? KALAPUR_APP_ID),
            deviceClientId: String(data.deviceClientId ?? ''),
            stars: typeof data.stars === 'number' ? data.stars : 5,
            comment: String(data.comment ?? ''),
            playerTag: typeof data.playerTag === 'string' ? data.playerTag : undefined,
            platform: (data.platform as DevicePlatform) ?? 'other',
            appVersion: String(data.appVersion ?? ''),
            createdAtMs: timestampToMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeOwnerLiveDevices(
  onData: (rows: LiveDeviceRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'liveDevices';
  const q = query(
    collection(db, path),
    where('appId', '==', KALAPUR_APP_ID),
    limit(1000)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: LiveDeviceRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            appId: String(data.appId ?? KALAPUR_APP_ID),
            deviceClientId: String(data.deviceClientId ?? d.id),
            platform: (data.platform as DevicePlatform) ?? 'other',
            browser: String(data.browser ?? 'Unknown'),
            appVersion: String(data.appVersion ?? ''),
            currentScreen: (data.currentScreen as LiveScreen) ?? 'website',
            isInstalled: Boolean(data.isInstalled),
            isStandalone: Boolean(data.isStandalone),
            liked: Boolean(data.liked),
            gamesPlayed: typeof data.gamesPlayed === 'number' ? data.gamesPlayed : 0,
            escapesCount: typeof data.escapesCount === 'number' ? data.escapesCount : 0,
            playerTag: typeof data.playerTag === 'string' ? data.playerTag : undefined,
            firstSeenAtMs: timestampToMs(data.firstSeenAt),
            lastSeenAtMs: timestampToMs(data.lastSeenAt),
          };
        })
        .sort((a, b) => b.lastSeenAtMs - a.lastSeenAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function syncOwnerGlobalStatsFromDevices(
  liveDevices: LiveDeviceRecord[],
  currentStats: SiteStatsRecord
): Promise<void> {
  const path = 'siteStats/global';
  const deviceLikes = liveDevices.filter((d) => d.liked).length;
  const deviceGames = liveDevices.reduce((sum, d) => sum + d.gamesPlayed, 0);
  const deviceEscapes = liveDevices.reduce((sum, d) => sum + d.escapesCount, 0);

  const payload = {
    appId: KALAPUR_APP_ID,
    totalLikes: Math.max(currentStats.totalLikes, deviceLikes),
    totalVisits: Math.max(currentStats.totalVisits, liveDevices.length),
    totalGamesStarted: Math.max(currentStats.totalGamesStarted, deviceGames),
    totalEscapes: Math.max(currentStats.totalEscapes, deviceEscapes),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteStats', 'global'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteOwnerRecord(
  col: 'downloads' | 'ratings' | 'liveDevices',
  docId: string
): Promise<void> {
  const path = `${col}/${docId}`;
  try {
    await deleteDoc(doc(db, col, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
