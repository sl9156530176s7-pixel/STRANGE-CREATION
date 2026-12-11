import React, { useState, useEffect, useMemo } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  ShieldCheck,
  Lock,
  LogOut,
  X,
  Download,
  Smartphone,
  Monitor,
  Star,
  Trash2,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Eye,
  EyeOff,
  DollarSign,
  Copy,
  Check,
  ExternalLink,
  Heart,
  Radio,
  Gamepad2,
  Trophy,
  FileSpreadsheet,
  Film,
  Link2,
  Plus,
  Layers,
} from 'lucide-react';
import { auth, googleProvider, OWNER_EMAIL } from '../firebase';
import {
  DEFAULT_SITE_STATS,
  DownloadEventRecord,
  PlayerRatingRecord,
  LiveDeviceRecord,
  SiteStatsRecord,
  DevicePlatform,
  LiveScreen,
  subscribeOwnerDownloads,
  subscribeOwnerRatings,
  subscribeOwnerLiveDevices,
  subscribePublicSiteStats,
  syncOwnerGlobalStatsFromDevices,
  deleteOwnerRecord,
} from '../services/analyticsService';
import {
  MonetizationConfig,
  DEFAULT_MONETIZATION_CONFIG,
  subscribeMonetizationConfig,
  saveMonetizationConfig,
  isValidPublisherId,
  isValidAdSlotId,
  buildAdsTxtContent,
} from '../services/monetizationService';
import {
  BioLinkIcon,
  BioLinkItem,
  DEFAULT_SHOWCASE_CONFIG,
  ShowcaseConfig,
  loadCachedShowcaseConfig,
  parseTrailerVideoUrl,
  saveShowcaseConfig,
  subscribeShowcaseConfig,
} from '../services/showcaseService';
import {
  DEFAULT_STUDIO_APPS,
  StudioAppCategory,
  StudioAppItem,
  formatCategoryLabel,
  guessAppNameFromUrl,
  loadCachedStudioAppsConfig,
  saveStudioAppsConfig,
  subscribeStudioAppsConfig,
} from '../services/studioCatalogService';

const OWNER_PASSCODE_SHA256 = 'e5f0b505e016aa4870718754048ae3d5be0305b7b595a14cebf7e633d0c08062';
const OWNER_UNLOCK_SESSION_KEY = 'kalapur_owner_unlocked_v2';
const ONLINE_WINDOW_MS = 180_000; // 3 minutes from latest heartbeat

async function verifyOwnerPassword(candidate: string): Promise<boolean> {
  const clean = candidate.trim();
  if (!clean) return false;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(clean);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hashHex === OWNER_PASSCODE_SHA256;
  }
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16) === 'b9549fef';
}

interface OwnerDashboardModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: DashboardTab;
}

class DashboardErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { errorMessage: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { errorMessage: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { errorMessage: error.message || 'Failed to render Owner Dashboard.' };
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <div className="p-6 text-center space-y-3 text-stone-200">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto" />
          <h3 className="font-serif font-bold text-lg text-white">Dashboard Data Error</h3>
          <p className="text-xs text-stone-400 break-words max-w-md mx-auto">
            {this.state.errorMessage}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function formatTimestamp(ms: number): string {
  try {
    return new Date(ms).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Unknown time';
  }
}

function formatRelativeAgo(ms: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return formatTimestamp(ms);
}

function formatScreenLabel(screen: LiveScreen): string {
  switch (screen) {
    case 'playing':
      return 'In 3D Game';
    case 'menu':
      return 'Main Menu';
    case 'ending':
      return 'Escape Ending';
    case 'website':
    default:
      return 'Website';
  }
}

function formatInstallType(t: DownloadEventRecord['installType']): string {
  switch (t) {
    case 'pwa_installed':
      return 'PWA Installed';
    case 'install_prompt_accepted':
      return 'Install Accepted';
    case 'standalone_launch':
      return 'Installed App Launch';
    case 'install_guide_opened':
      return 'Install Clicked';
    default:
      return t;
  }
}

function isConfirmedDownloadType(t: DownloadEventRecord['installType']): boolean {
  return (
    t === 'pwa_installed' ||
    t === 'install_prompt_accepted' ||
    t === 'standalone_launch'
  );
}

function formatFirebaseAuthError(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as { code?: string }).code ?? '');
    if (code === 'auth/popup-blocked') {
      return 'Sign-in popup was blocked by your browser. Allow popups for this site and click Sign In again.';
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return 'Google Sign-In popup was closed before finishing. Click Sign In to try again.';
    }
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `Domain "${host}" is not authorized in Firebase Authentication Settings yet. Add "${host}" under Authentication → Settings → Authorized domains in Firebase Console.`;
    }
  }
  return err instanceof Error ? err.message : 'Google Sign-In cancelled or blocked.';
}

function csvEscape(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsvFile(filename: string, headers: string[], rows: unknown[][]): void {
  const lines = [
    headers.map(csvEscape).join(','),
    ...rows.map((r) => r.map(csvEscape).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function PlatformBadge({ platform }: { platform: DevicePlatform }) {
  if (platform === 'android') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-[11px] font-mono">
        <Smartphone className="w-3 h-3" />
        Android
      </span>
    );
  }
  if (platform === 'ios') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-950/70 border border-sky-700/60 text-sky-300 text-[11px] font-mono">
        <Smartphone className="w-3 h-3" />
        iPhone/iPad
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300 text-[11px] font-mono">
      <Monitor className="w-3 h-3" />
      {platform === 'desktop' ? 'Desktop' : 'Other'}
    </span>
  );
}

export type DashboardTab = 'live' | 'downloads' | 'likesRatings' | 'monetization' | 'showcase' | 'apps';
type DeviceFilterMode = 'all' | 'online' | 'installed' | 'liked' | 'playing';
type DownloaderViewMode = 'unique' | 'events';

const OwnerDashboardContent: React.FC<{ onClose: () => void; initialTab?: DashboardTab }> = ({
  onClose,
  initialTab = 'live',
}) => {
  const [passcodeUnlocked, setPasscodeUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(OWNER_UNLOCK_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [verifyingPassword, setVerifyingPassword] = useState(false);

  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [liveDevices, setLiveDevices] = useState<LiveDeviceRecord[]>([]);
  const [downloads, setDownloads] = useState<DownloadEventRecord[]>([]);
  const [ratings, setRatings] = useState<PlayerRatingRecord[]>([]);
  const [siteStats, setSiteStats] = useState<SiteStatsRecord>(DEFAULT_SITE_STATS);
  const [dataError, setDataError] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [syncingCounters, setSyncingCounters] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilterMode>('all');
  const [downloaderView, setDownloaderView] = useState<DownloaderViewMode>('unique');
  const [platformFilter, setPlatformFilter] = useState<'all' | DevicePlatform>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [monetizationConfig, setMonetizationConfig] = useState<MonetizationConfig>(
    DEFAULT_MONETIZATION_CONFIG
  );
  const [adsEnabledDraft, setAdsEnabledDraft] = useState(false);
  const [publisherIdDraft, setPublisherIdDraft] = useState('');
  const [landingBannerSlotDraft, setLandingBannerSlotDraft] = useState('');
  const [landingMidSlotDraft, setLandingMidSlotDraft] = useState('');
  const [savingAds, setSavingAds] = useState(false);
  const [adsSaveMessage, setAdsSaveMessage] = useState<string | null>(null);
  const [adsSaveError, setAdsSaveError] = useState<string | null>(null);
  const [copiedAdsTxt, setCopiedAdsTxt] = useState(false);

  const [showcaseInitial] = useState<ShowcaseConfig>(() => loadCachedShowcaseConfig());
  const [trailerUrlDraft, setTrailerUrlDraft] = useState(showcaseInitial.trailerVideoUrl);
  const [trailerTitleDraft, setTrailerTitleDraft] = useState(showcaseInitial.trailerTitle);
  const [trailerCaptionDraft, setTrailerCaptionDraft] = useState(showcaseInitial.trailerCaption);
  const [bioHeadingDraft, setBioHeadingDraft] = useState(showcaseInitial.bioHeading);
  const [bioHandleDraft, setBioHandleDraft] = useState(showcaseInitial.bioHandle);
  const [bioTaglineDraft, setBioTaglineDraft] = useState(showcaseInitial.bioTagline);
  const [bioLinksDraft, setBioLinksDraft] = useState<BioLinkItem[]>(showcaseInitial.bioLinks);
  const [savingShowcase, setSavingShowcase] = useState(false);
  const [showcaseSaveMsg, setShowcaseSaveMsg] = useState<string | null>(null);
  const [showcaseSaveErr, setShowcaseSaveErr] = useState<string | null>(null);

  const [studioAppsInitial] = useState(() => loadCachedStudioAppsConfig());
  const [studioAppsDraft, setStudioAppsDraft] = useState<StudioAppItem[]>(studioAppsInitial.apps);
  const [newAppUrl, setNewAppUrl] = useState('');
  const [newAppName, setNewAppName] = useState('');
  const [newAppCategory, setNewAppCategory] = useState<StudioAppCategory>('web');
  const [newAppTagline, setNewAppTagline] = useState('');
  const [newAppDescription, setNewAppDescription] = useState('');
  const [newAppPwaUrl, setNewAppPwaUrl] = useState('');
  const [newAppPlatform, setNewAppPlatform] = useState('Web, Android, iOS & PC');
  const [savingApps, setSavingApps] = useState(false);
  const [appsSaveMsg, setAppsSaveMsg] = useState<string | null>(null);
  const [appsSaveErr, setAppsSaveErr] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const isVerifiedOwner = Boolean(
    passcodeUnlocked && user && user.email === OWNER_EMAIL && user.emailVerified
  );

  useEffect(() => {
    if (!isVerifiedOwner) {
      setLiveDevices([]);
      setDownloads([]);
      setRatings([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setDataError(null);

    const unsubLive = subscribeOwnerLiveDevices(
      (rows) => {
        setLiveDevices(rows);
        setLoadingData(false);
      },
      (err) => {
        setDataError(err.message);
        setLoadingData(false);
      }
    );

    const unsubDownloads = subscribeOwnerDownloads(
      (rows) => {
        setDownloads(rows);
        setLoadingData(false);
      },
      (err) => {
        setDataError(err.message);
        setLoadingData(false);
      }
    );

    const unsubRatings = subscribeOwnerRatings(
      (rows) => {
        setRatings(rows);
      },
      (err) => {
        setDataError(err.message);
      }
    );

    const unsubSiteStats = subscribePublicSiteStats(
      (statsSnap) => {
        setSiteStats(statsSnap);
      },
      (err) => {
        setDataError(err.message);
      }
    );

    const unsubMonetization = subscribeMonetizationConfig(
      (cfg) => {
        setMonetizationConfig(cfg);
        setAdsEnabledDraft(cfg.adsEnabled);
        setPublisherIdDraft(cfg.publisherId);
        setLandingBannerSlotDraft(cfg.landingBannerSlot);
        setLandingMidSlotDraft(cfg.landingMidSlot);
      },
      (err) => {
        setAdsSaveError(err.message);
      }
    );

    const unsubShowcase = subscribeShowcaseConfig(
      (cfg) => {
        setTrailerUrlDraft(cfg.trailerVideoUrl);
        setTrailerTitleDraft(cfg.trailerTitle);
        setTrailerCaptionDraft(cfg.trailerCaption);
        setBioHeadingDraft(cfg.bioHeading);
        setBioHandleDraft(cfg.bioHandle);
        setBioTaglineDraft(cfg.bioTagline);
        setBioLinksDraft(cfg.bioLinks);
      },
      (err) => {
        setShowcaseSaveErr(err.message);
      }
    );

    const unsubStudioApps = subscribeStudioAppsConfig(
      (cfg) => {
        setStudioAppsDraft(cfg.apps);
      },
      (err) => {
        setAppsSaveErr(err.message);
      }
    );

    return () => {
      unsubLive();
      unsubDownloads();
      unsubRatings();
      unsubSiteStats();
      unsubMonetization();
      unsubShowcase();
      unsubStudioApps();
    };
  }, [isVerifiedOwner]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingPassword(true);
    setPasswordError(null);
    try {
      const ok = await verifyOwnerPassword(passwordInput);
      if (ok) {
        try {
          sessionStorage.setItem(OWNER_UNLOCK_SESSION_KEY, '1');
        } catch {
          // ignore
        }
        setPasscodeUnlocked(true);
        setPasswordInput('');
      } else {
        setPasswordError('Incorrect owner password. Access denied.');
      }
    } finally {
      setVerifyingPassword(false);
    }
  };

  const handleLockDashboard = () => {
    try {
      sessionStorage.removeItem(OWNER_UNLOCK_SESSION_KEY);
    } catch {
      // ignore
    }
    setPasscodeUnlocked(false);
    setPasswordInput('');
    setPasswordError(null);
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth).catch(() => {});
    handleLockDashboard();
    setDataError(null);
  };

  const handleDelete = async (
    col: 'downloads' | 'ratings' | 'liveDevices',
    docId: string
  ) => {
    setDeletingId(docId);
    try {
      await deleteOwnerRecord(col, docId);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSyncCounters = async () => {
    setSyncingCounters(true);
    setSyncNotice(null);
    try {
      await syncOwnerGlobalStatsFromDevices(liveDevices, siteStats);
      setSyncNotice('Global counters synced with live device records.');
      window.setTimeout(() => setSyncNotice(null), 3500);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to sync counters.');
    } finally {
      setSyncingCounters(false);
    }
  };

  const handleSaveShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingShowcase(true);
    setShowcaseSaveMsg(null);
    setShowcaseSaveErr(null);
    try {
      await saveShowcaseConfig({
        trailerVideoUrl: trailerUrlDraft,
        trailerTitle: trailerTitleDraft,
        trailerCaption: trailerCaptionDraft,
        bioHeading: bioHeadingDraft,
        bioHandle: bioHandleDraft,
        bioTagline: bioTaglineDraft,
        bioLinks: bioLinksDraft,
      });
      setShowcaseSaveMsg('Trailer & Link in Bio published to all website visitors!');
      window.setTimeout(() => setShowcaseSaveMsg(null), 4000);
    } catch (err) {
      setShowcaseSaveErr(err instanceof Error ? err.message : 'Failed to save Trailer & Link in Bio.');
    } finally {
      setSavingShowcase(false);
    }
  };

  const handleAddAndPublishStudioApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppsSaveMsg(null);
    setAppsSaveErr(null);

    const cleanUrl = newAppUrl.trim();
    const cleanName = newAppName.trim() || guessAppNameFromUrl(cleanUrl);
    if (!cleanUrl) {
      setAppsSaveErr('Paste your app link first (https://...).');
      return;
    }
    if (!cleanName) {
      setAppsSaveErr('Enter an app name.');
      return;
    }
    if (studioAppsDraft.length >= 12) {
      setAppsSaveErr('Maximum of 12 studio apps reached. Remove an old entry first.');
      return;
    }

    const nextApp: StudioAppItem = {
      id: `app_${Date.now().toString(36)}`,
      name: cleanName.slice(0, 60),
      category: newAppCategory,
      tagline: (newAppTagline.trim() || `${formatCategoryLabel(newAppCategory)} by Strange Creation`).slice(0, 100),
      description: (
        newAppDescription.trim() ||
        `Built by Strange Creation. Open directly in your browser or install as a PWA across mobile and desktop.`
      ).slice(0, 280),
      appUrl: cleanUrl.slice(0, 400),
      pwaDownloadUrl: (newAppPwaUrl.trim() || cleanUrl).slice(0, 400),
      platformLabel: (newAppPlatform.trim() || 'Web, Android, iOS & PC').slice(0, 60),
      featured: false,
    };

    const nextList = [...studioAppsDraft, nextApp];
    setSavingApps(true);
    try {
      await saveStudioAppsConfig(nextList);
      setStudioAppsDraft(nextList);
      setNewAppUrl('');
      setNewAppName('');
      setNewAppTagline('');
      setNewAppDescription('');
      setNewAppPwaUrl('');
      setAppsSaveMsg(`"${nextApp.name}" added and published to Strange Creation website!`);
      window.setTimeout(() => setAppsSaveMsg(null), 4000);
    } catch (err) {
      setAppsSaveErr(err instanceof Error ? err.message : 'Failed to publish app.');
    } finally {
      setSavingApps(false);
    }
  };

  const handleSaveAppsOrderOrDelete = async (nextList: StudioAppItem[], notice: string) => {
    setSavingApps(true);
    setAppsSaveMsg(null);
    setAppsSaveErr(null);
    try {
      await saveStudioAppsConfig(nextList);
      setStudioAppsDraft(nextList);
      setAppsSaveMsg(notice);
      window.setTimeout(() => setAppsSaveMsg(null), 3500);
    } catch (err) {
      setAppsSaveErr(err instanceof Error ? err.message : 'Failed to update catalog.');
    } finally {
      setSavingApps(false);
    }
  };

  const handleSaveMonetization = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAds(true);
    setAdsSaveMessage(null);
    setAdsSaveError(null);
    try {
      await saveMonetizationConfig({
        adsEnabled: adsEnabledDraft,
        publisherId: publisherIdDraft,
        landingBannerSlot: landingBannerSlotDraft,
        landingMidSlot: landingMidSlotDraft,
      });
      setAdsSaveMessage(
        adsEnabledDraft
          ? 'Google AdSense settings saved and activated on the studio website.'
          : 'Ad settings saved. Banners are currently paused.'
      );
    } catch (err) {
      setAdsSaveError(err instanceof Error ? err.message : 'Could not save monetization settings.');
    } finally {
      setSavingAds(false);
    }
  };

  const adsTxtContent = buildAdsTxtContent(publisherIdDraft || monetizationConfig.publisherId);
  const adsLiveActive =
    monetizationConfig.adsEnabled &&
    isValidPublisherId(monetizationConfig.publisherId) &&
    isValidAdSlotId(monetizationConfig.landingBannerSlot);

  const handleCopyAdsTxt = async () => {
    try {
      await navigator.clipboard.writeText(adsTxtContent);
      setCopiedAdsTxt(true);
      window.setTimeout(() => setCopiedAdsTxt(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadAdsTxt = () => {
    const blob = new Blob([`${adsTxtContent}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ads.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Deduplicated unique downloader list combining confirmed download events + installed live devices
  const uniqueDownloaders = useMemo(() => {
    const deviceMetaById = new Map<string, LiveDeviceRecord>();
    for (const d of liveDevices) {
      deviceMetaById.set(d.deviceClientId, d);
    }

    const map = new Map<
      string,
      {
        deviceClientId: string;
        platform: DevicePlatform;
        browser: string;
        appVersion: string;
        playerTag?: string;
        latestInstallType: DownloadEventRecord['installType'];
        confirmed: boolean;
        eventCount: number;
        latestAtMs: number;
        isOnline: boolean;
        gamesPlayed: number;
        escapesCount: number;
        liked: boolean;
      }
    >();

    for (const d of liveDevices) {
      if (!d.isInstalled && !d.isStandalone) continue;
      map.set(d.deviceClientId, {
        deviceClientId: d.deviceClientId,
        platform: d.platform,
        browser: d.browser,
        appVersion: d.appVersion,
        playerTag: d.playerTag,
        latestInstallType: d.isStandalone ? 'standalone_launch' : 'pwa_installed',
        confirmed: true,
        eventCount: 1,
        latestAtMs: d.lastSeenAtMs,
        isOnline: nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS,
        gamesPlayed: d.gamesPlayed,
        escapesCount: d.escapesCount,
        liked: d.liked,
      });
    }

    for (const ev of downloads) {
      const existing = map.get(ev.deviceClientId);
      const isConf = isConfirmedDownloadType(ev.installType);
      const liveMatch = deviceMetaById.get(ev.deviceClientId);
      if (!existing) {
        map.set(ev.deviceClientId, {
          deviceClientId: ev.deviceClientId,
          platform: ev.platform,
          browser: ev.browser,
          appVersion: ev.appVersion,
          playerTag: ev.playerTag || liveMatch?.playerTag,
          latestInstallType: ev.installType,
          confirmed: isConf,
          eventCount: 1,
          latestAtMs: ev.createdAtMs,
          isOnline: liveMatch ? nowMs - liveMatch.lastSeenAtMs <= ONLINE_WINDOW_MS : false,
          gamesPlayed: liveMatch?.gamesPlayed ?? 0,
          escapesCount: liveMatch?.escapesCount ?? 0,
          liked: liveMatch?.liked ?? false,
        });
      } else {
        existing.eventCount += 1;
        if (isConf) existing.confirmed = true;
        if (!existing.playerTag && ev.playerTag) existing.playerTag = ev.playerTag;
        if (ev.createdAtMs > existing.latestAtMs) {
          existing.latestAtMs = ev.createdAtMs;
          existing.latestInstallType = ev.installType;
          existing.browser = ev.browser;
          existing.appVersion = ev.appVersion;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.latestAtMs - a.latestAtMs);
  }, [liveDevices, downloads, nowMs]);

  const stats = useMemo(() => {
    const onlineDevices = liveDevices.filter((d) => nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS);
    const onlinePlaying = onlineDevices.filter((d) => d.currentScreen === 'playing').length;
    const onlineMenu = onlineDevices.filter((d) => d.currentScreen === 'menu').length;
    const onlineWeb = onlineDevices.filter((d) => d.currentScreen === 'website').length;

    const likedDevices = liveDevices.filter((d) => d.liked);
    const confirmedDownloaderIds = new Set<string>();
    for (const ev of downloads) {
      if (isConfirmedDownloadType(ev.installType)) {
        confirmedDownloaderIds.add(ev.deviceClientId);
      }
    }
    for (const dev of liveDevices) {
      if (dev.isInstalled || dev.isStandalone) {
        confirmedDownloaderIds.add(dev.deviceClientId);
      }
    }

    const platformByDevice = new Map<string, DevicePlatform>();
    for (const ev of downloads) {
      if (!platformByDevice.has(ev.deviceClientId)) {
        platformByDevice.set(ev.deviceClientId, ev.platform);
      }
    }
    for (const dev of liveDevices) {
      platformByDevice.set(dev.deviceClientId, dev.platform);
    }

    let androidCount = 0;
    let iosCount = 0;
    let desktopCount = 0;
    for (const p of platformByDevice.values()) {
      if (p === 'android') androidCount++;
      else if (p === 'ios') iosCount++;
      else if (p === 'desktop') desktopCount++;
    }

    let downloadersAndroid = 0;
    let downloadersIos = 0;
    let downloadersDesktop = 0;
    for (const row of uniqueDownloaders) {
      if (row.platform === 'android') downloadersAndroid++;
      else if (row.platform === 'ios') downloadersIos++;
      else if (row.platform === 'desktop') downloadersDesktop++;
    }

    const totalDownloadersCount = uniqueDownloaders.length;
    const confirmedDownloadersCount = confirmedDownloaderIds.size;
    const clickedOnlyDownloadersCount = Math.max(0, totalDownloadersCount - confirmedDownloadersCount);

    const totalGamesFromDevices = liveDevices.reduce((sum, d) => sum + d.gamesPlayed, 0);
    const totalEscapesFromDevices = liveDevices.reduce((sum, d) => sum + d.escapesCount, 0);

    const avgRating =
      ratings.length > 0
        ? (ratings.reduce((acc, r) => acc + r.stars, 0) / ratings.length).toFixed(1)
        : '—';

    return {
      onlineCount: onlineDevices.length,
      onlinePlaying,
      onlineMenu,
      onlineWeb,
      totalKnownDevices: platformByDevice.size,
      installedDevicesCount: liveDevices.filter((d) => d.isInstalled || d.isStandalone).length,
      totalDownloadersCount,
      confirmedDownloadersCount,
      clickedOnlyDownloadersCount,
      downloadersAndroid,
      downloadersIos,
      downloadersDesktop,
      totalInstallEvents: downloads.length,
      totalLikes: Math.max(siteStats.totalLikes, likedDevices.length),
      likedDevicesCount: likedDevices.length,
      totalVisits: Math.max(siteStats.totalVisits, liveDevices.length),
      totalGamesStarted: Math.max(siteStats.totalGamesStarted, totalGamesFromDevices),
      totalEscapes: Math.max(siteStats.totalEscapes, totalEscapesFromDevices),
      androidCount,
      iosCount,
      desktopCount,
      avgRating,
    };
  }, [liveDevices, downloads, uniqueDownloaders, ratings, siteStats, nowMs]);

  const filteredLiveDevices = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return liveDevices.filter((d) => {
      if (platformFilter !== 'all' && d.platform !== platformFilter) return false;
      const isOnline = nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS;
      if (deviceFilter === 'online' && !isOnline) return false;
      if (deviceFilter === 'installed' && !d.isInstalled && !d.isStandalone) return false;
      if (deviceFilter === 'liked' && !d.liked) return false;
      if (deviceFilter === 'playing' && (!isOnline || d.currentScreen !== 'playing')) return false;
      if (!term) return true;
      return (
        d.browser.toLowerCase().includes(term) ||
        d.deviceClientId.toLowerCase().includes(term) ||
        d.currentScreen.toLowerCase().includes(term) ||
        (d.playerTag || '').toLowerCase().includes(term) ||
        d.appVersion.toLowerCase().includes(term)
      );
    });
  }, [liveDevices, platformFilter, deviceFilter, searchTerm, nowMs]);

  const filteredUniqueDownloaders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return uniqueDownloaders.filter((d) => {
      if (platformFilter !== 'all' && d.platform !== platformFilter) return false;
      if (!term) return true;
      return (
        d.browser.toLowerCase().includes(term) ||
        d.deviceClientId.toLowerCase().includes(term) ||
        d.latestInstallType.toLowerCase().includes(term) ||
        (d.playerTag || '').toLowerCase().includes(term) ||
        d.appVersion.toLowerCase().includes(term)
      );
    });
  }, [uniqueDownloaders, platformFilter, searchTerm]);

  const filteredDownloadEvents = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return downloads.filter((d) => {
      if (platformFilter !== 'all' && d.platform !== platformFilter) return false;
      if (!term) return true;
      return (
        d.browser.toLowerCase().includes(term) ||
        d.deviceClientId.toLowerCase().includes(term) ||
        d.installType.toLowerCase().includes(term) ||
        (d.playerTag || '').toLowerCase().includes(term) ||
        d.appVersion.toLowerCase().includes(term)
      );
    });
  }, [downloads, platformFilter, searchTerm]);

  const filteredLikedDevices = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return liveDevices.filter((d) => {
      if (!d.liked) return false;
      if (platformFilter !== 'all' && d.platform !== platformFilter) return false;
      if (!term) return true;
      return (
        d.browser.toLowerCase().includes(term) ||
        d.deviceClientId.toLowerCase().includes(term) ||
        (d.playerTag || '').toLowerCase().includes(term)
      );
    });
  }, [liveDevices, platformFilter, searchTerm]);

  const filteredRatings = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return ratings.filter((r) => {
      if (platformFilter !== 'all' && r.platform !== platformFilter) return false;
      if (!term) return true;
      return (
        r.comment.toLowerCase().includes(term) ||
        (r.playerTag || '').toLowerCase().includes(term) ||
        r.deviceClientId.toLowerCase().includes(term)
      );
    });
  }, [ratings, platformFilter, searchTerm]);

  const handleExportCsv = () => {
    if (activeTab === 'live') {
      downloadCsvFile(
        `kalapur-live-devices-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          'Device ID',
          'Player Tag',
          'Online Now',
          'Screen',
          'Platform',
          'Browser',
          'Installed',
          'Liked',
          'Games Played',
          'Escapes',
          'Version',
          'Last Seen',
        ],
        filteredLiveDevices.map((d) => [
          d.deviceClientId,
          d.playerTag || '',
          nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS ? 'YES' : 'NO',
          d.currentScreen,
          d.platform,
          d.browser,
          d.isInstalled ? 'YES' : 'NO',
          d.liked ? 'YES' : 'NO',
          d.gamesPlayed,
          d.escapesCount,
          `v${d.appVersion}`,
          formatTimestamp(d.lastSeenAtMs),
        ])
      );
    } else if (activeTab === 'downloads') {
      downloadCsvFile(
        `kalapur-downloaders-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Downloader #', 'Device ID', 'Player Tag', 'Platform', 'Browser', 'Confirmed Install', 'Latest Event', 'Events', 'Version', 'Latest Time'],
        filteredUniqueDownloaders.map((d, idx) => [
          idx + 1,
          d.deviceClientId,
          d.playerTag || '',
          d.platform,
          d.browser,
          d.confirmed ? 'YES' : 'Click Only',
          formatInstallType(d.latestInstallType),
          d.eventCount,
          `v${d.appVersion}`,
          formatTimestamp(d.latestAtMs),
        ])
      );
    }
  };

  return (
    <div className="w-full max-w-6xl rounded-2xl border border-stone-800 bg-[#0b0c12] shadow-2xl text-stone-100 max-h-[92vh] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-stone-800 px-5 sm:px-7 py-4 bg-[#07080d]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-950/60 border border-red-700/60 text-red-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-red-400">
              Strange Creation Studio Admin
            </p>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-white">
              Owner Dashboard — Live Online, Downloaders, Likes &amp; Reviews
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {passcodeUnlocked && (
            <button
              type="button"
              onClick={handleLockDashboard}
              className="px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-amber-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              title="Lock Owner Dashboard"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          )}
          {user && passcodeUnlocked && (
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-stone-400 hover:bg-stone-800 hover:text-white cursor-pointer"
            aria-label="Close Owner Dashboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
        {!passcodeUnlocked ? (
          <form onSubmit={handlePasswordSubmit} className="max-w-sm mx-auto py-10 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-950/50 border border-red-700/60 flex items-center justify-center text-red-400">
              <KeyRound className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-serif font-bold text-white">Owner Password Required</h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                Enter the studio owner password to unlock live players, download analytics, likes &amp; reviews.
              </p>
            </div>

            {passwordError && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-700/70 text-xs text-red-200">
                {passwordError}
              </div>
            )}

            <div className="relative text-left">
              <input
                type={showPassword ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Enter owner password"
                autoComplete="current-password"
                autoFocus
                className="w-full pl-4 pr-11 py-3 rounded-xl border border-stone-700 bg-stone-950 text-sm text-white placeholder:text-stone-600 focus:border-red-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-1 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={verifyingPassword || !passwordInput.trim()}
              className="w-full py-3 px-5 rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
            >
              {verifyingPassword ? 'Verifying...' : 'Unlock Owner Dashboard'}
            </button>
          </form>
        ) : !authReady ? (
          <div className="py-16 text-center text-sm text-stone-400 flex flex-col items-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-red-400" />
            <span>Checking Studio Owner Session...</span>
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto py-10 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-950/50 border border-red-700/60 flex items-center justify-center text-red-400">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-serif font-bold text-white">Owner Sign-In Required</h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                Sign in with the official Strange Creation Google account ({' '}
                <code className="text-stone-200">{OWNER_EMAIL}</code> ) to inspect live players,
                app downloads, likes, and player ratings.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-700/70 text-xs text-red-200">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              disabled={authLoading}
              className="w-full py-3 px-5 rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 transition-colors"
            >
              {authLoading ? 'Opening Google Sign-In...' : 'Sign In with Google (Owner)'}
            </button>
          </div>
        ) : !isVerifiedOwner ? (
          <div className="max-w-md mx-auto py-10 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="text-lg font-serif font-bold text-white">Access Restricted</h3>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              Signed in as <strong className="text-stone-200">{user.email}</strong>. Only the
              verified studio owner (<code className="text-stone-200">{OWNER_EMAIL}</code>) can
              access live analytics and player feedback.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Switch Google Account
            </button>
          </div>
        ) : (
          <>
            {/* Verified Owner Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-800/60 bg-emerald-950/25 px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Verified Owner: <strong>{user.email}</strong> • Real-time Firestore Listeners Active
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {syncNotice && <span className="text-emerald-300 font-medium">{syncNotice}</span>}
                <button
                  type="button"
                  onClick={() => void handleSyncCounters()}
                  disabled={syncingCounters}
                  className="px-3 py-1.5 rounded-lg border border-emerald-700/60 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  title="Sync global likes/runs/escapes totals with recorded device totals"
                >
                  <RefreshCw className={`w-3 h-3 ${syncingCounters ? 'animate-spin' : ''}`} />
                  <span>Sync Global Counters</span>
                </button>
              </div>
            </div>

            {dataError && (
              <div className="p-3.5 rounded-xl border border-red-700/70 bg-red-950/50 text-xs text-red-200 break-words">
                {dataError}
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Live Online Now */}
              <div className="rounded-xl border border-emerald-800/60 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Live Online Now
                  </span>
                  <Radio className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-serif font-bold text-white tabular-nums">
                  {stats.onlineCount}
                </div>
                <div className="text-[11px] text-stone-400">
                  {stats.onlinePlaying} Playing · {stats.onlineMenu} Menu · {stats.onlineWeb} Web
                </div>
              </div>

              {/* Total Downloaders */}
              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Total Downloaders</span>
                  <Download className="w-4 h-4 text-red-400" />
                </div>
                <div className="text-2xl font-serif font-bold text-white tabular-nums">
                  {stats.totalDownloadersCount}
                </div>
                <div className="text-[11px] text-stone-500">
                  {stats.confirmedDownloadersCount} confirmed · {stats.totalKnownDevices} devices · {stats.totalInstallEvents} events
                </div>
              </div>

              {/* Live Likes & Rating */}
              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Live Likes &amp; Rating</span>
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-serif font-bold text-white tabular-nums">
                    {stats.totalLikes} ♥
                  </span>
                  <span className="text-xs font-mono text-amber-300 inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {stats.avgRating}/5 ({ratings.length})
                  </span>
                </div>
                <div className="text-[11px] text-stone-500">
                  {stats.likedDevicesCount} verified liked device{stats.likedDevicesCount === 1 ? '' : 's'}
                </div>
              </div>

              {/* Gameplay & Platforms */}
              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Runs / Escapes / OS</span>
                  <Gamepad2 className="w-4 h-4 text-sky-400" />
                </div>
                <div className="flex items-center gap-3 text-base font-mono font-bold text-white pt-0.5">
                  <span>{stats.totalGamesStarted} Runs</span>
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" />
                    {stats.totalEscapes}
                  </span>
                </div>
                <div className="text-[11px] text-stone-400 font-mono">
                  {stats.androidCount}A / {stats.iosCount}iOS / {stats.desktopCount}PC · {stats.totalVisits} Visits
                </div>
              </div>
            </div>

            {/* Filter & Tab Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('live')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'live'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Live Devices ({liveDevices.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('downloads')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'downloads'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Downloaders ({uniqueDownloaders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('likesRatings')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'likesRatings'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Likes &amp; Ratings ({stats.likedDevicesCount}♥ / {ratings.length}★)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('monetization')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'monetization'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Ads &amp; Earnings</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('showcase')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'showcase'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Trailer &amp; Bio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('apps')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'apps'
                      ? 'bg-sky-600 border-sky-400 text-slate-950'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Apps &amp; PWA ({studioAppsDraft.length})</span>
                </button>
              </div>

              {activeTab !== 'monetization' && activeTab !== 'showcase' && activeTab !== 'apps' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filter player, browser, device..."
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-stone-800 bg-stone-950 text-xs text-stone-100 placeholder:text-stone-600 focus:border-red-500 focus:outline-none w-48 sm:w-52"
                    />
                  </div>
                  <select
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value as 'all' | DevicePlatform)}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-800 bg-stone-950 text-xs text-stone-200 focus:border-red-500 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Platforms</option>
                    <option value="android">Android</option>
                    <option value="ios">iPhone / iPad</option>
                    <option value="desktop">Desktop</option>
                    <option value="other">Other</option>
                  </select>
                  {(activeTab === 'live' || activeTab === 'downloads') && (
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      title="Export table to CSV"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>CSV</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Tab Content */}
            {activeTab === 'monetization' ? (
              <div className="space-y-5">
                <div
                  className={`rounded-xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs ${
                    adsLiveActive
                      ? 'border-emerald-800/70 bg-emerald-950/30 text-emerald-200'
                      : 'border-amber-800/60 bg-amber-950/25 text-amber-200'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-sm text-white">
                      {adsLiveActive
                        ? 'Google AdSense Active on Website'
                        : 'Google AdSense Not Configured Yet'}
                    </div>
                    <p className="text-stone-300">
                      {adsLiveActive
                        ? `Serving real Google AdSense units for ${monetizationConfig.publisherId} on the landing page (3D gameplay remains ad-free).`
                        : 'Add your real Google AdSense Publisher ID and Ad Slot IDs below once approved to start earning from website visits.'}
                    </p>
                  </div>
                  <a
                    href="https://adsense.google.com/start/"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-100 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Open Google AdSense</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid lg:grid-cols-12 gap-5">
                  <form
                    onSubmit={(e) => void handleSaveMonetization(e)}
                    className="lg:col-span-7 rounded-xl border border-stone-800 bg-stone-950/75 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                      <div>
                        <h3 className="text-base font-serif font-bold text-white">
                          AdSense Monetization Settings
                        </h3>
                        <p className="text-xs text-stone-400">
                          Synced securely to Cloud Firestore (owner writable only)
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={adsEnabledDraft}
                          onChange={(e) => {
                            setAdsEnabledDraft(e.target.checked);
                            setAdsSaveError(null);
                            setAdsSaveMessage(null);
                          }}
                          className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                        />
                        <span>Enable Website Ads</span>
                      </label>
                    </div>

                    {adsSaveError && (
                      <div className="p-3 rounded-lg border border-red-700/70 bg-red-950/50 text-xs text-red-200">
                        {adsSaveError}
                      </div>
                    )}
                    {adsSaveMessage && (
                      <div className="p-3 rounded-lg border border-emerald-700/70 bg-emerald-950/50 text-xs text-emerald-200">
                        {adsSaveMessage}
                      </div>
                    )}

                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1.5">
                        <span className="text-stone-300 font-medium">
                          Google AdSense Publisher ID
                        </span>
                        <input
                          type="text"
                          value={publisherIdDraft}
                          onChange={(e) => setPublisherIdDraft(e.target.value)}
                          placeholder="ca-pub-1234567890123456"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono placeholder:text-stone-600 focus:border-red-500 focus:outline-none"
                        />
                      </label>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1.5">
                          <span className="text-stone-300 font-medium">
                            Primary Ad Slot ID (Below Trailer)
                          </span>
                          <input
                            type="text"
                            value={landingBannerSlotDraft}
                            onChange={(e) => setLandingBannerSlotDraft(e.target.value)}
                            placeholder="1234567890"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono placeholder:text-stone-600 focus:border-red-500 focus:outline-none"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-stone-300 font-medium">
                            Secondary Ad Slot ID (Optional)
                          </span>
                          <input
                            type="text"
                            value={landingMidSlotDraft}
                            onChange={(e) => setLandingMidSlotDraft(e.target.value)}
                            placeholder="0987654321"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono placeholder:text-stone-600 focus:border-red-500 focus:outline-none"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-stone-500">
                        Revenue is tracked directly inside your Google AdSense payout account.
                      </span>
                      <button
                        type="submit"
                        disabled={savingAds}
                        className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {savingAds ? 'Saving...' : 'Save Ad Settings'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-5 rounded-xl border border-stone-800 bg-stone-950/75 p-5 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-base font-serif font-bold text-white">
                        How to Start Earning with AdSense
                      </h3>
                      <p className="text-xs text-stone-400">
                        Follow these steps to stay compliant with Google AdSense policies:
                      </p>
                    </div>

                    <ol className="space-y-2 text-xs text-stone-300 list-decimal list-inside leading-relaxed">
                      <li>
                        Apply at <strong className="text-white">adsense.google.com</strong> using your studio email (<code className="text-stone-200">{OWNER_EMAIL}</code>).
                      </li>
                      <li>
                        Connect your live website domain (custom domains verify <code className="text-stone-200">/ads.txt</code> smoothly).
                      </li>
                      <li>
                        Once approved, create 1–2 responsive <strong className="text-white">Display Ad Units</strong> and paste your IDs on the left.
                      </li>
                      <li>
                        Ads stay off active 3D horror gameplay so FPS remains smooth at 90 FPS.
                      </li>
                    </ol>

                    <div className="pt-2 border-t border-stone-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-stone-300">
                          Your <code className="text-stone-100">ads.txt</code> line
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleCopyAdsTxt()}
                            className="px-2.5 py-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 text-[11px] text-stone-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedAdsTxt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedAdsTxt ? 'Copied' : 'Copy'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadAdsTxt}
                            className="px-2.5 py-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 text-[11px] text-stone-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                      <pre className="p-2.5 rounded-lg bg-black border border-stone-800 text-[11px] font-mono text-stone-300 overflow-x-auto">
                        {adsTxtContent}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'showcase' ? (
              <form onSubmit={(e) => void handleSaveShowcase(e)} className="space-y-5">
                {showcaseSaveErr && (
                  <div className="p-3 rounded-lg border border-red-700/70 bg-red-950/50 text-xs text-red-200">
                    {showcaseSaveErr}
                  </div>
                )}
                {showcaseSaveMsg && (
                  <div className="p-3 rounded-lg border border-emerald-700/70 bg-emerald-950/50 text-xs text-emerald-200">
                    {showcaseSaveMsg}
                  </div>
                )}

                <div className="grid lg:grid-cols-12 gap-5">
                  {/* Trailer Video Settings */}
                  <div className="lg:col-span-5 rounded-xl border border-stone-800 bg-stone-950/75 p-5 space-y-4">
                    <div className="border-b border-stone-800 pb-3">
                      <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
                        <Film className="w-4 h-4 text-red-400" />
                        <span>Website Official Trailer Video</span>
                      </h3>
                      <p className="text-xs text-stone-400 mt-0.5">
                        Paste a YouTube link, YouTube Shorts link, or direct .mp4 video URL (leave blank to use built-in animated trailer).
                      </p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1.5">
                        <span className="text-stone-300 font-medium">
                          Trailer Video URL (YouTube / MP4)
                        </span>
                        <input
                          type="text"
                          value={trailerUrlDraft}
                          onChange={(e) => setTrailerUrlDraft(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=... or https://.../trailer.mp4"
                          className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono placeholder:text-stone-600 focus:border-red-500 focus:outline-none"
                        />
                        <span className="block text-[11px] font-mono text-stone-500">
                          Detected Mode:{' '}
                          <strong className="text-stone-300 uppercase">
                            {parseTrailerVideoUrl(trailerUrlDraft).type === 'youtube'
                              ? 'YouTube Video Embed'
                              : parseTrailerVideoUrl(trailerUrlDraft).type === 'video'
                              ? 'Direct MP4/WebM Video'
                              : 'Built-In Animated Trailer'}
                          </strong>
                        </span>
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-stone-300 font-medium">Trailer Section Heading</span>
                        <input
                          type="text"
                          value={trailerTitleDraft}
                          onChange={(e) => setTrailerTitleDraft(e.target.value)}
                          maxLength={100}
                          className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 focus:border-red-500 focus:outline-none"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-stone-300 font-medium">Trailer Description</span>
                        <textarea
                          rows={3}
                          value={trailerCaptionDraft}
                          onChange={(e) => setTrailerCaptionDraft(e.target.value)}
                          maxLength={240}
                          className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 focus:border-red-500 focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>

                  {/* End-of-Page Link in Bio Customizer */}
                  <div className="lg:col-span-7 rounded-xl border border-stone-800 bg-stone-950/75 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
                      <div>
                        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
                          <Link2 className="w-4 h-4 text-red-400" />
                          <span>End-of-Page Link in Bio</span>
                        </h3>
                        <p className="text-xs text-stone-400 mt-0.5">
                          Shown at the bottom of your website &amp; linked at the end of your trailer video.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (bioLinksDraft.length >= 8) return;
                          setBioLinksDraft((prev) => [
                            ...prev,
                            {
                              id: `custom_${Date.now().toString(36)}`,
                              label: 'New Social / Link',
                              subtitle: 'Follow Strange Creation',
                              url: 'https://youtube.com',
                              icon: 'link',
                            },
                          ]);
                        }}
                        disabled={bioLinksDraft.length >= 8}
                        className="px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5 text-red-400" />
                        <span>Add Link ({bioLinksDraft.length}/8)</span>
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-stone-300 font-medium">Bio Card Title</span>
                        <input
                          type="text"
                          value={bioHeadingDraft}
                          onChange={(e) => setBioHeadingDraft(e.target.value)}
                          maxLength={80}
                          className="w-full px-3 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 focus:border-red-500 focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-stone-300 font-medium">Creator Handle</span>
                        <input
                          type="text"
                          value={bioHandleDraft}
                          onChange={(e) => setBioHandleDraft(e.target.value)}
                          maxLength={48}
                          className="w-full px-3 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono focus:border-red-500 focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1 text-xs">
                      <span className="text-stone-300 font-medium">Short Bio Tagline</span>
                      <input
                        type="text"
                        value={bioTaglineDraft}
                        onChange={(e) => setBioTaglineDraft(e.target.value)}
                        maxLength={200}
                        className="w-full px-3 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 focus:border-red-500 focus:outline-none"
                      />
                    </label>

                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      {bioLinksDraft.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg border border-stone-800 bg-black/60 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-stone-400">
                              Link #{idx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                value={item.icon}
                                onChange={(e) => {
                                  const icon = e.target.value as BioLinkIcon;
                                  setBioLinksDraft((prev) =>
                                    prev.map((row, rIdx) => (rIdx === idx ? { ...row, icon } : row))
                                  );
                                }}
                                className="px-2 py-1 rounded border border-stone-800 bg-stone-950 text-stone-200 text-[11px]"
                              >
                                <option value="game">Game</option>
                                <option value="download">Download</option>
                                <option value="trailer">Trailer</option>
                                <option value="youtube">YouTube</option>
                                <option value="instagram">Instagram</option>
                                <option value="github">GitHub</option>
                                <option value="link">Web Link</option>
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  setBioLinksDraft((prev) => prev.filter((_, rIdx) => rIdx !== idx))
                                }
                                className="p-1 rounded hover:bg-red-950 text-stone-500 hover:text-red-400 cursor-pointer"
                                title="Remove link"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={item.label}
                              onChange={(e) => {
                                const label = e.target.value;
                                setBioLinksDraft((prev) =>
                                  prev.map((row, rIdx) => (rIdx === idx ? { ...row, label } : row))
                                );
                              }}
                              placeholder="Button Title"
                              maxLength={60}
                              className="px-2.5 py-1.5 rounded border border-stone-800 bg-stone-950 text-stone-100"
                            />
                            <input
                              type="text"
                              value={item.subtitle}
                              onChange={(e) => {
                                const subtitle = e.target.value;
                                setBioLinksDraft((prev) =>
                                  prev.map((row, rIdx) => (rIdx === idx ? { ...row, subtitle } : row))
                                );
                              }}
                              placeholder="Short subtitle"
                              maxLength={100}
                              className="px-2.5 py-1.5 rounded border border-stone-800 bg-stone-950 text-stone-300"
                            />
                          </div>
                          <input
                            type="text"
                            value={item.url}
                            onChange={(e) => {
                              const url = e.target.value;
                              setBioLinksDraft((prev) =>
                                prev.map((row, rIdx) => (rIdx === idx ? { ...row, url } : row))
                              );
                            }}
                            placeholder="https://... or #play-game / #install-app / #trailer"
                            maxLength={400}
                            className="w-full px-2.5 py-1.5 rounded border border-stone-800 bg-stone-950 text-stone-200 font-mono text-[11px]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-stone-800 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTrailerUrlDraft(DEFAULT_SHOWCASE_CONFIG.trailerVideoUrl);
                          setTrailerTitleDraft(DEFAULT_SHOWCASE_CONFIG.trailerTitle);
                          setTrailerCaptionDraft(DEFAULT_SHOWCASE_CONFIG.trailerCaption);
                          setBioHeadingDraft(DEFAULT_SHOWCASE_CONFIG.bioHeading);
                          setBioHandleDraft(DEFAULT_SHOWCASE_CONFIG.bioHandle);
                          setBioTaglineDraft(DEFAULT_SHOWCASE_CONFIG.bioTagline);
                          setBioLinksDraft(DEFAULT_SHOWCASE_CONFIG.bioLinks);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs cursor-pointer"
                      >
                        Reset Defaults
                      </button>
                      <button
                        type="submit"
                        disabled={savingShowcase}
                        className="px-5 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                      >
                        {savingShowcase ? 'Publishing...' : 'Save Trailer & Bio'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            ) : activeTab === 'apps' ? (
              <div className="space-y-5">
                {appsSaveErr && (
                  <div className="p-3 rounded-lg border border-red-700/70 bg-red-950/50 text-xs text-red-200">
                    {appsSaveErr}
                  </div>
                )}
                {appsSaveMsg && (
                  <div className="p-3 rounded-lg border border-emerald-700/70 bg-emerald-950/50 text-xs text-emerald-200">
                    {appsSaveMsg}
                  </div>
                )}

                <div className="grid lg:grid-cols-12 gap-5">
                  {/* Add App & PWA Download Link Form */}
                  <form
                    onSubmit={(e) => void handleAddAndPublishStudioApp(e)}
                    className="lg:col-span-6 rounded-xl border border-stone-800 bg-stone-950/80 p-5 space-y-4"
                  >
                    <div className="border-b border-stone-800 pb-3">
                      <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
                        <Plus className="w-4 h-4 text-sky-400" />
                        <span>Add App &amp; PWA Download Link</span>
                      </h3>
                      <p className="text-xs text-stone-400 mt-0.5">
                        Paste any Strange Creation project link (AI, Game, Utility, Web App) to publish it to the main website with Open + PWA Install actions.
                      </p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-stone-300 font-medium">Project / App Link (URL) *</span>
                        <input
                          type="url"
                          value={newAppUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewAppUrl(val);
                            if (!newAppName.trim()) {
                              const guessed = guessAppNameFromUrl(val);
                              if (guessed) setNewAppName(guessed);
                            }
                          }}
                          placeholder="https://sl9156530176s7-pixel.github.io/my-app/"
                          required
                          maxLength={400}
                          className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                        />
                      </label>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-stone-300 font-medium">App Name *</span>
                          <input
                            type="text"
                            value={newAppName}
                            onChange={(e) => setNewAppName(e.target.value)}
                            placeholder="e.g. STRANGE 11"
                            required
                            maxLength={60}
                            className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-stone-300 font-medium">App Category *</span>
                          <select
                            value={newAppCategory}
                            onChange={(e) => setNewAppCategory(e.target.value as StudioAppCategory)}
                            className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 focus:border-sky-500 focus:outline-none cursor-pointer"
                          >
                            <option value="ai">AI Assistant</option>
                            <option value="game">3D / Web Game</option>
                            <option value="web">Web App</option>
                            <option value="utility">Utility &amp; Tool</option>
                            <option value="creative">Creative Studio</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-stone-300 font-medium">Short Tagline</span>
                          <input
                            type="text"
                            value={newAppTagline}
                            onChange={(e) => setNewAppTagline(e.target.value)}
                            placeholder="e.g. Smart Daily Companion"
                            maxLength={100}
                            className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-stone-300 font-medium">Platforms</span>
                          <input
                            type="text"
                            value={newAppPlatform}
                            onChange={(e) => setNewAppPlatform(e.target.value)}
                            placeholder="Web, Android, iOS & PC"
                            maxLength={60}
                            className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-stone-300 font-medium">
                          PWA / Download Link (Optional — defaults to App Link)
                        </span>
                        <input
                          type="text"
                          value={newAppPwaUrl}
                          onChange={(e) => setNewAppPwaUrl(e.target.value)}
                          placeholder="Leave blank to install App Link as PWA, or paste custom download link"
                          maxLength={400}
                          className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 font-mono placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-stone-300 font-medium">Description</span>
                        <textarea
                          rows={2}
                          value={newAppDescription}
                          onChange={(e) => setNewAppDescription(e.target.value)}
                          placeholder="What does this app do?"
                          maxLength={280}
                          className="w-full px-3.5 py-2 rounded-lg border border-stone-800 bg-black text-stone-100 placeholder:text-stone-600 focus:border-sky-500 focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingApps}
                        className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                      >
                        {savingApps ? 'Publishing...' : 'Add App & Publish'}
                      </button>
                    </div>
                  </form>

                  {/* Published Apps List */}
                  <div className="lg:col-span-6 rounded-xl border border-stone-800 bg-stone-950/80 p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                      <div>
                        <h3 className="text-base font-serif font-bold text-white">
                          Published Studio Catalog ({studioAppsDraft.length}/12)
                        </h3>
                        <p className="text-xs text-stone-400">
                          Shown live on the Strange Creation homepage.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingApps}
                        onClick={() =>
                          void handleSaveAppsOrderOrDelete(
                            DEFAULT_STUDIO_APPS,
                            'Studio catalog reset to default releases.'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs cursor-pointer disabled:opacity-50"
                      >
                        Reset Defaults
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {studioAppsDraft.map((app) => (
                        <div
                          key={app.id}
                          className="p-3.5 rounded-lg border border-stone-800 bg-black/60 flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-serif font-bold text-sm text-white">
                                {app.name}
                              </span>
                              <span className="font-mono text-[11px] text-sky-400">
                                {formatCategoryLabel(app.category)}
                              </span>
                            </div>
                            {app.tagline && (
                              <div className="text-stone-300">{app.tagline}</div>
                            )}
                            <div className="font-mono text-[11px] text-stone-500 truncate">
                              {app.appUrl}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={savingApps || studioAppsDraft.length <= 1}
                            onClick={() =>
                              void handleSaveAppsOrderOrDelete(
                                studioAppsDraft.filter((row) => row.id !== app.id),
                                `Removed "${app.name}" from catalog.`
                              )
                            }
                            className="p-1.5 rounded hover:bg-red-950 text-stone-500 hover:text-red-400 cursor-pointer disabled:opacity-35 shrink-0"
                            title="Remove app from catalog"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : loadingData ? (
              <div className="py-12 text-center text-xs text-stone-400">
                Loading real-time Firestore records...
              </div>
            ) : activeTab === 'live' ? (
              <div className="space-y-3">
                {/* Sub-filters */}
                <div className="flex flex-wrap gap-2 text-xs">
                  {(
                    [
                      { id: 'all', label: `All Devices (${liveDevices.length})` },
                      { id: 'online', label: `Online Now (${stats.onlineCount})` },
                      { id: 'playing', label: `Playing 3D Now (${stats.onlinePlaying})` },
                      { id: 'installed', label: `Installed PWA (${stats.installedDevicesCount})` },
                      { id: 'liked', label: `Liked ❤️ (${stats.likedDevicesCount})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDeviceFilter(f.id)}
                      className={`px-3 py-1 rounded-full border text-[11px] font-medium cursor-pointer transition-colors ${
                        deviceFilter === f.id
                          ? 'bg-stone-100 text-black border-white font-bold'
                          : 'bg-stone-900/80 border-stone-800 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredLiveDevices.length === 0 ? (
                  <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-10 text-center text-xs sm:text-sm text-stone-400">
                    No matching live devices found yet. Visitors opening the website or installed PWA while online appear here in real time.
                  </div>
                ) : (
                  <div className="rounded-xl border border-stone-800 overflow-x-auto bg-stone-950/60">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-800 bg-stone-900/60 text-stone-400 font-mono uppercase text-[11px]">
                          <th className="py-3 px-4">Live Status</th>
                          <th className="py-3 px-4">Player / Device</th>
                          <th className="py-3 px-4">Platform &amp; Browser</th>
                          <th className="py-3 px-4">App &amp; Like</th>
                          <th className="py-3 px-4">Runs / Escapes</th>
                          <th className="py-3 px-4">Last Seen</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800/70">
                        {filteredLiveDevices.map((d) => {
                          const isOnline = nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS;
                          return (
                            <tr key={d.id} className="hover:bg-stone-900/40">
                              <td className="py-3 px-4 whitespace-nowrap">
                                {isOnline ? (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-600/60 text-emerald-300 text-[11px] font-mono">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    LIVE • {formatScreenLabel(d.currentScreen)}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-400 text-[11px] font-mono">
                                    Offline ({formatScreenLabel(d.currentScreen)})
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-stone-100">
                                  {d.playerTag ? d.playerTag : <span className="text-stone-400">Anonymous Player</span>}
                                </div>
                                <div className="font-mono text-[11px] text-stone-500">
                                  {d.deviceClientId.slice(0, 14)} • v{d.appVersion}
                                </div>
                              </td>
                              <td className="py-3 px-4 space-y-1">
                                <div>
                                  <PlatformBadge platform={d.platform} />
                                </div>
                                <div className="text-stone-400 text-[11px]">{d.browser}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {d.isInstalled || d.isStandalone ? (
                                    <span className="px-2 py-0.5 rounded bg-red-950/70 border border-red-700/60 text-red-200 text-[11px] font-mono">
                                      {d.isStandalone ? 'Installed App' : 'Installed'}
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-400 text-[11px] font-mono">
                                      Browser
                                    </span>
                                  )}
                                  {d.liked && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/80 border border-rose-600/60 text-rose-200 text-[11px] font-mono">
                                      <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                                      Liked
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-stone-300 whitespace-nowrap">
                                {d.gamesPlayed} Runs / {d.escapesCount} Esc
                              </td>
                              <td className="py-3 px-4 text-stone-400 whitespace-nowrap">
                                {formatRelativeAgo(d.lastSeenAtMs, nowMs)}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => void handleDelete('liveDevices', d.id)}
                                  disabled={deletingId === d.id}
                                  className="p-1.5 rounded hover:bg-red-950 text-stone-500 hover:text-red-400 cursor-pointer disabled:opacity-40"
                                  title="Remove device record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : activeTab === 'downloads' ? (
              <div className="space-y-3">
                {/* Total Downloader Number Summary Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-800/50 bg-red-950/20 px-4 py-3 text-xs">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-stone-300 font-medium">Total Downloader Number:</span>
                    <span className="text-xl font-serif font-bold text-white tabular-nums">
                      {stats.totalDownloadersCount}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-stone-300">
                    <span className="text-emerald-300">Confirmed: {stats.confirmedDownloadersCount}</span>
                    <span className="text-stone-600">·</span>
                    <span className="text-amber-200">Click-Only: {stats.clickedOnlyDownloadersCount}</span>
                    <span className="text-stone-600">·</span>
                    <span>Android: {stats.downloadersAndroid}</span>
                    <span className="text-stone-600">·</span>
                    <span>iPhone/iPad: {stats.downloadersIos}</span>
                    <span className="text-stone-600">·</span>
                    <span>Desktop: {stats.downloadersDesktop}</span>
                    <span className="text-stone-600">·</span>
                    <span className="text-stone-400">Events: {downloads.length}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDownloaderView('unique')}
                      className={`px-3 py-1 rounded-full border text-[11px] font-medium cursor-pointer ${
                        downloaderView === 'unique'
                          ? 'bg-stone-100 text-black border-white font-bold'
                          : 'bg-stone-900 border-stone-800 text-stone-300'
                      }`}
                    >
                      Unique Downloaders ({uniqueDownloaders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDownloaderView('events')}
                      className={`px-3 py-1 rounded-full border text-[11px] font-medium cursor-pointer ${
                        downloaderView === 'events'
                          ? 'bg-stone-100 text-black border-white font-bold'
                          : 'bg-stone-900 border-stone-800 text-stone-300'
                      }`}
                    >
                      All Install Event Logs ({downloads.length})
                    </button>
                  </div>
                  <span className="text-[11px] text-stone-400">
                    Deduplicates repeat launches so 1 player counts accurately once.
                  </span>
                </div>

                {downloaderView === 'unique' ? (
                  filteredUniqueDownloaders.length === 0 ? (
                    <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-10 text-center text-xs sm:text-sm text-stone-400">
                      No downloaders recorded yet. Once visitors install the PWA or launch the installed app while online, they appear here automatically.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-stone-800 overflow-x-auto bg-stone-950/60">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-stone-800 bg-stone-900/60 text-stone-400 font-mono uppercase text-[11px]">
                            <th className="py-3 px-4">#</th>
                            <th className="py-3 px-4">Platform</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Browser</th>
                            <th className="py-3 px-4">Player / Device</th>
                            <th className="py-3 px-4">Events</th>
                            <th className="py-3 px-4">Version</th>
                            <th className="py-3 px-4">Latest Activity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-800/70">
                          {filteredUniqueDownloaders.map((row, idx) => (
                            <tr key={row.deviceClientId} className="hover:bg-stone-900/40">
                              <td className="py-3 px-4 font-mono text-stone-400 tabular-nums">
                                #{idx + 1}
                              </td>
                              <td className="py-3 px-4">
                                <PlatformBadge platform={row.platform} />
                              </td>
                              <td className="py-3 px-4">
                                {row.confirmed ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-[11px] font-mono">
                                    Confirmed ({formatInstallType(row.latestInstallType)})
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-700/60 text-amber-200 text-[11px] font-mono">
                                    Install Clicked
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-stone-300">{row.browser}</td>
                              <td className="py-3 px-4 font-mono text-stone-300 text-[11px]">
                                {row.playerTag && (
                                  <span className="text-amber-300 font-sans font-semibold mr-1.5">
                                    {row.playerTag}
                                  </span>
                                )}
                                <span className="text-stone-400">{row.deviceClientId.slice(0, 14)}</span>
                                {row.isOnline && (
                                  <span className="ml-1.5 text-emerald-400 font-bold">● LIVE</span>
                                )}
                              </td>
                              <td className="py-3 px-4 font-mono text-stone-400">{row.eventCount}</td>
                              <td className="py-3 px-4 font-mono text-stone-300">v{row.appVersion}</td>
                              <td className="py-3 px-4 text-stone-400 whitespace-nowrap">
                                {formatTimestamp(row.latestAtMs)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                ) : filteredDownloadEvents.length === 0 ? (
                  <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-10 text-center text-xs sm:text-sm text-stone-400">
                    No raw download event logs recorded yet.
                  </div>
                ) : (
                  <div className="rounded-xl border border-stone-800 overflow-x-auto bg-stone-950/60">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-800 bg-stone-900/60 text-stone-400 font-mono uppercase text-[11px]">
                          <th className="py-3 px-4">#</th>
                          <th className="py-3 px-4">Platform</th>
                          <th className="py-3 px-4">Event</th>
                          <th className="py-3 px-4">Browser</th>
                          <th className="py-3 px-4">Device ID</th>
                          <th className="py-3 px-4">Version</th>
                          <th className="py-3 px-4">Timestamp</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800/70">
                        {filteredDownloadEvents.map((row, idx) => (
                          <tr key={row.id} className="hover:bg-stone-900/40">
                            <td className="py-3 px-4 font-mono text-stone-400 tabular-nums">
                              #{idx + 1}
                            </td>
                            <td className="py-3 px-4">
                              <PlatformBadge platform={row.platform} />
                            </td>
                            <td className="py-3 px-4 font-medium text-stone-200">
                              {formatInstallType(row.installType)}
                              {row.playerTag && (
                                <span className="ml-2 text-amber-300 font-mono text-[11px]">
                                  ({row.playerTag})
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-stone-300">{row.browser}</td>
                            <td className="py-3 px-4 font-mono text-stone-400 text-[11px]">
                              {row.deviceClientId.slice(0, 14)}
                            </td>
                            <td className="py-3 px-4 font-mono text-stone-300">v{row.appVersion}</td>
                            <td className="py-3 px-4 text-stone-400 whitespace-nowrap">
                              {formatTimestamp(row.createdAtMs)}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => void handleDelete('downloads', row.id)}
                                disabled={deletingId === row.id}
                                className="p-1.5 rounded hover:bg-red-950 text-stone-500 hover:text-red-400 cursor-pointer disabled:opacity-40"
                                title="Remove entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* Likes & Player Ratings Tab */
              <div className="space-y-6">
                {/* Live Likes Section */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-serif font-bold text-white inline-flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                      <span>All Live Likes ({stats.totalLikes} Total • {filteredLikedDevices.length} Matching Devices)</span>
                    </h3>
                  </div>

                  {filteredLikedDevices.length === 0 ? (
                    <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-6 text-center text-xs text-stone-400">
                      No device Like records match this filter yet. Players clicking the Like ❤️ button on the website or main menu appear here immediately.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredLikedDevices.map((d) => {
                        const isOnline = nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS;
                        return (
                          <div
                            key={d.id}
                            className="rounded-xl border border-rose-900/50 bg-rose-950/15 p-3.5 flex items-start justify-between gap-2 text-xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
                                <span className="font-semibold text-white">
                                  {d.playerTag || 'Kalapur Fan'}
                                </span>
                                {isOnline && (
                                  <span className="text-[10px] font-mono text-emerald-400">● LIVE</span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <PlatformBadge platform={d.platform} />
                                <span className="text-stone-400">{d.browser}</span>
                              </div>
                              <div className="text-[11px] font-mono text-stone-500">
                                {d.deviceClientId.slice(0, 12)} • {d.gamesPlayed} Runs •{' '}
                                {formatRelativeAgo(d.lastSeenAtMs, nowMs)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Star Ratings Section */}
                <div className="space-y-3 border-t border-stone-800 pt-5">
                  <h3 className="text-sm font-serif font-bold text-white inline-flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>Player Star Ratings &amp; Reviews ({filteredRatings.length})</span>
                  </h3>

                  {filteredRatings.length === 0 ? (
                    <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-8 text-center text-xs sm:text-sm text-stone-400">
                      No player ratings synced yet. Ratings submitted via Rate Us while online appear here automatically.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredRatings.map((row) => (
                        <div
                          key={row.id}
                          className="rounded-xl border border-stone-800 bg-stone-950/70 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <Star
                                    key={n}
                                    className={`w-4 h-4 ${
                                      n <= row.stars
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-stone-700'
                                    }`}
                                  />
                                ))}
                              </div>
                              <PlatformBadge platform={row.platform} />
                              {row.playerTag && (
                                <span className="text-xs font-semibold text-amber-200">
                                  {row.playerTag}
                                </span>
                              )}
                              <span className="text-[11px] font-mono text-stone-500">
                                v{row.appVersion} • {formatTimestamp(row.createdAtMs)}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                              {row.comment ? row.comment : <span className="text-stone-500 italic">No written comment</span>}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDelete('ratings', row.id)}
                            disabled={deletingId === row.id}
                            className="self-start p-1.5 rounded hover:bg-red-950 text-stone-500 hover:text-red-400 cursor-pointer disabled:opacity-40"
                            title="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export const OwnerDashboardModal: React.FC<OwnerDashboardModalProps> = ({
  open,
  onClose,
  initialTab = 'live',
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Strange Creation Owner Dashboard"
    >
      <DashboardErrorBoundary>
        <OwnerDashboardContent onClose={onClose} initialTab={initialTab} />
      </DashboardErrorBoundary>
    </div>
  );
};
