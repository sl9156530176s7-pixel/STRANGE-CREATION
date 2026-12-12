import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Pencil,
  Upload,
  ArrowUp,
  ArrowDown,
  Megaphone,
  Mail,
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
  StudioAppStatus,
  compressImageFileToDataUrl,
  formatCategoryLabel,
  formatStatusLabel,
  guessAppNameFromUrl,
  loadCachedStudioAppsConfig,
  saveStudioAppsConfig,
  subscribeStudioAppsConfig,
} from '../services/studioCatalogService';
import {
  AnnouncementItem,
  ContactMessageRecord,
  NewsletterSubscriberRecord,
  deleteCommunityDoc,
  loadCachedAnnouncementsConfig,
  saveAnnouncementsConfig,
  subscribeAnnouncementsConfig,
  subscribeOwnerContactMessages,
  subscribeOwnerNewsletterSubscribers,
} from '../services/communityService';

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
        <div className="p-6 text-center space-y-3 text-slate-200">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto" />
          <h3 className="font-display font-bold text-lg text-white">Dashboard Data Error</h3>
          <p className="text-xs text-slate-400 break-words max-w-md mx-auto">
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
      return 'Sign-in popup was blocked by your browser. Click "Sign In with Google (Owner)" below to open Google verification.';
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
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[11px] font-mono">
      <Monitor className="w-3 h-3" />
      {platform === 'desktop' ? 'Desktop' : 'Other'}
    </span>
  );
}

export type DashboardTab =
  | 'downloads'
  | 'live'
  | 'apps'
  | 'announcements'
  | 'community'
  | 'likesRatings'
  | 'showcase'
  | 'monetization';

type DeviceFilterMode = 'all' | 'online' | 'installed' | 'liked' | 'playing';
type DownloaderViewMode = 'unique' | 'events';

const OwnerDashboardContent: React.FC<{ onClose: () => void; initialTab?: DashboardTab }> = ({
  onClose,
  initialTab = 'downloads',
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
  const [newsletterRows, setNewsletterRows] = useState<NewsletterSubscriberRecord[]>([]);
  const [contactRows, setContactRows] = useState<ContactMessageRecord[]>([]);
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

  // Full Studio Projects CRUD State
  const [studioAppsInitial] = useState(() => loadCachedStudioAppsConfig());
  const [studioAppsDraft, setStudioAppsDraft] = useState<StudioAppItem[]>(studioAppsInitial.apps);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [appUrlDraft, setAppUrlDraft] = useState('');
  const [appNameDraft, setAppNameDraft] = useState('');
  const [appCategoryDraft, setAppCategoryDraft] = useState<StudioAppCategory>('web');
  const [appCategoryLabelDraft, setAppCategoryLabelDraft] = useState('');
  const [appStatusDraft, setAppStatusDraft] = useState<StudioAppStatus>('published');
  const [appDeveloperDraft, setAppDeveloperDraft] = useState('STRANGE CREATION');
  const [appFounderDraft, setAppFounderDraft] = useState('Soham Dnyaneshwar Lokhande');
  const [appTaglineDraft, setAppTaglineDraft] = useState('');
  const [appDescriptionDraft, setAppDescriptionDraft] = useState('');
  const [appPwaUrlDraft, setAppPwaUrlDraft] = useState('');
  const [appPlatformDraft, setAppPlatformDraft] = useState('Web, Android, iOS & PC');
  const [appThumbDraft, setAppThumbDraft] = useState('');
  const [appFeaturesDraft, setAppFeaturesDraft] = useState('');
  const [appFeaturedDraft, setAppFeaturedDraft] = useState(true);
  const [adminAppSearch, setAdminAppSearch] = useState('');
  const [adminAppCatFilter, setAdminAppCatFilter] = useState<'all' | StudioAppCategory>('all');
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [savingApps, setSavingApps] = useState(false);
  const [appsSaveMsg, setAppsSaveMsg] = useState<string | null>(null);
  const [appsSaveErr, setAppsSaveErr] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Announcements Draft State
  const [announcementsInitial] = useState(() => loadCachedAnnouncementsConfig());
  const [announcementsDraft, setAnnouncementsDraft] = useState<AnnouncementItem[]>(announcementsInitial.items);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');
  const [newAnnBadge, setNewAnnBadge] = useState('Announcement');
  const [newAnnLink, setNewAnnLink] = useState('');
  const [savingAnnouncements, setSavingAnnouncements] = useState(false);
  const [annSaveMsg, setAnnSaveMsg] = useState<string | null>(null);
  const [annSaveErr, setAnnSaveErr] = useState<string | null>(null);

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
      setNewsletterRows([]);
      setContactRows([]);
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
      (rows) => setRatings(rows),
      (err) => setDataError(err.message)
    );

    const unsubSiteStats = subscribePublicSiteStats(
      (statsSnap) => setSiteStats(statsSnap),
      (err) => setDataError(err.message)
    );

    const unsubMonetization = subscribeMonetizationConfig(
      (cfg) => {
        setMonetizationConfig(cfg);
        setAdsEnabledDraft(cfg.adsEnabled);
        setPublisherIdDraft(cfg.publisherId);
        setLandingBannerSlotDraft(cfg.landingBannerSlot);
        setLandingMidSlotDraft(cfg.landingMidSlot);
      },
      (err) => setAdsSaveError(err.message)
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
      (err) => setShowcaseSaveErr(err.message)
    );

    const unsubStudioApps = subscribeStudioAppsConfig(
      (cfg) => setStudioAppsDraft(cfg.apps),
      (err) => setAppsSaveErr(err.message)
    );

    const unsubAnnouncements = subscribeAnnouncementsConfig(
      (cfg) => setAnnouncementsDraft(cfg.items),
      (err) => setAnnSaveErr(err.message)
    );

    const unsubNewsletter = subscribeOwnerNewsletterSubscribers(
      (rows) => setNewsletterRows(rows),
      (err) => setDataError(err.message)
    );

    const unsubContact = subscribeOwnerContactMessages(
      (rows) => setContactRows(rows),
      (err) => setDataError(err.message)
    );

    return () => {
      unsubLive();
      unsubDownloads();
      unsubRatings();
      unsubSiteStats();
      unsubMonetization();
      unsubShowcase();
      unsubStudioApps();
      unsubAnnouncements();
      unsubNewsletter();
      unsubContact();
    };
  }, [isVerifiedOwner]);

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
        // If user entered the code and isn't signed in to Firebase owner auth yet, prompt Google Auth right away so Downloaders stream immediately
        if (!auth.currentUser) {
          void handleSignIn();
        }
      } else {
        setPasswordError('Incorrect owner code. Access denied.');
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

  const handleDeleteCommunity = async (
    col: 'newsletterSubscribers' | 'contactMessages',
    docId: string
  ) => {
    setDeletingId(docId);
    try {
      await deleteCommunityDoc(col, docId);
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
      setShowcaseSaveMsg('Trailer & Link in Bio published to all website visitors.');
      window.setTimeout(() => setShowcaseSaveMsg(null), 4000);
    } catch (err) {
      setShowcaseSaveErr(err instanceof Error ? err.message : 'Failed to save Trailer & Link in Bio.');
    } finally {
      setSavingShowcase(false);
    }
  };

  const resetAppForm = () => {
    setEditingAppId(null);
    setAppUrlDraft('');
    setAppNameDraft('');
    setAppCategoryDraft('web');
    setAppCategoryLabelDraft('');
    setAppStatusDraft('published');
    setAppDeveloperDraft('STRANGE CREATION');
    setAppFounderDraft('Soham Dnyaneshwar Lokhande');
    setAppTaglineDraft('');
    setAppDescriptionDraft('');
    setAppPwaUrlDraft('');
    setAppPlatformDraft('Web, Android, iOS & PC');
    setAppThumbDraft('');
    setAppFeaturesDraft('');
    setAppFeaturedDraft(true);
  };

  const startEditApp = (app: StudioAppItem) => {
    setEditingAppId(app.id);
    setAppUrlDraft(app.appUrl);
    setAppNameDraft(app.name);
    setAppCategoryDraft(app.category);
    setAppCategoryLabelDraft(app.categoryLabel || formatCategoryLabel(app.category));
    setAppStatusDraft(app.status || 'published');
    setAppDeveloperDraft(app.developer || 'STRANGE CREATION');
    setAppFounderDraft(app.founder || 'Soham Dnyaneshwar Lokhande');
    setAppTaglineDraft(app.tagline);
    setAppDescriptionDraft(app.description);
    setAppPwaUrlDraft(app.pwaDownloadUrl);
    setAppPlatformDraft(app.platformLabel);
    setAppThumbDraft(app.thumbnailUrl || '');
    setAppFeaturesDraft((app.features || []).join('\n'));
    setAppFeaturedDraft(app.featured);
    setAppsSaveMsg(null);
    setAppsSaveErr(null);
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAppsSaveErr(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setAppThumbDraft(compressed);
    } catch (err) {
      setAppsSaveErr(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProjectForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppsSaveMsg(null);
    setAppsSaveErr(null);

    const cleanUrl = appUrlDraft.trim();
    const cleanName = appNameDraft.trim() || guessAppNameFromUrl(cleanUrl);
    if (!cleanUrl) {
      setAppsSaveErr('Enter your project URL (or #play-kalapur for built-in 3D play).');
      return;
    }
    if (!cleanName) {
      setAppsSaveErr('Enter a project name.');
      return;
    }
    if (!editingAppId && studioAppsDraft.length >= 12) {
      setAppsSaveErr('Maximum of 12 studio projects reached. Delete an unused item first.');
      return;
    }

    const parsedFeatures = appFeaturesDraft
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    const builtItem: StudioAppItem = {
      id: editingAppId || `app_${Date.now().toString(36)}`,
      name: cleanName.slice(0, 60),
      category: appCategoryDraft,
      categoryLabel: (appCategoryLabelDraft.trim() || formatCategoryLabel(appCategoryDraft)).slice(0, 60),
      status: appStatusDraft,
      developer: (appDeveloperDraft.trim() || 'STRANGE CREATION').slice(0, 60),
      founder: (appFounderDraft.trim() || 'Soham Dnyaneshwar Lokhande').slice(0, 80),
      thumbnailUrl: appThumbDraft.trim(),
      features: parsedFeatures,
      tagline: (appTaglineDraft.trim() || `${formatCategoryLabel(appCategoryDraft)} by Strange Creation`).slice(0, 100),
      description: (
        appDescriptionDraft.trim() ||
        'Built by Strange Creation. Open directly in your browser or install as a PWA across mobile and desktop.'
      ).slice(0, 360),
      appUrl: cleanUrl.slice(0, 400),
      pwaDownloadUrl: (appPwaUrlDraft.trim() || cleanUrl).slice(0, 400),
      platformLabel: (appPlatformDraft.trim() || 'Web, Android, iOS & PC').slice(0, 60),
      featured: appFeaturedDraft,
    };

    const nextList = editingAppId
      ? studioAppsDraft.map((row) => (row.id === editingAppId ? builtItem : row))
      : [...studioAppsDraft, builtItem];

    setSavingApps(true);
    try {
      await saveStudioAppsConfig(nextList);
      setStudioAppsDraft(nextList);
      setAppsSaveMsg(
        editingAppId
          ? `Updated "${builtItem.name}" and saved permanently to Firestore!`
          : `Added "${builtItem.name}" and published permanently to Strange Creation!`
      );
      resetAppForm();
      window.setTimeout(() => setAppsSaveMsg(null), 4000);
    } catch (err) {
      setAppsSaveErr(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSavingApps(false);
    }
  };

  const handleSaveAppsList = async (nextList: StudioAppItem[], notice: string) => {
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

  const moveAppOrder = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= studioAppsDraft.length) return;
    const copy = [...studioAppsDraft];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    void handleSaveAppsList(copy, `Moved "${moved.name}" ${dir === -1 ? 'up' : 'down'}.`);
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnnSaveMsg(null);
    setAnnSaveErr(null);
    if (!newAnnTitle.trim() || !newAnnBody.trim()) {
      setAnnSaveErr('Enter both an announcement title and message.');
      return;
    }
    if (announcementsDraft.length >= 8) {
      setAnnSaveErr('Up to 8 announcements can be active. Delete an old one first.');
      return;
    }

    const nextItems: AnnouncementItem[] = [
      {
        id: `ann_${Date.now().toString(36)}`,
        title: newAnnTitle.trim().slice(0, 100),
        body: newAnnBody.trim().slice(0, 300),
        dateLabel: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        badge: (newAnnBadge.trim() || 'Announcement').slice(0, 32),
        linkUrl: newAnnLink.trim().slice(0, 400),
      },
      ...announcementsDraft,
    ];

    setSavingAnnouncements(true);
    try {
      await saveAnnouncementsConfig(nextItems);
      setAnnouncementsDraft(nextItems);
      setNewAnnTitle('');
      setNewAnnBody('');
      setNewAnnLink('');
      setAnnSaveMsg('Announcement published to Strange Creation homepage!');
      window.setTimeout(() => setAnnSaveMsg(null), 3500);
    } catch (err) {
      setAnnSaveErr(err instanceof Error ? err.message : 'Failed to publish announcement.');
    } finally {
      setSavingAnnouncements(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    const nextItems = announcementsDraft.filter((row) => row.id !== id);
    setSavingAnnouncements(true);
    try {
      await saveAnnouncementsConfig(nextItems);
      setAnnouncementsDraft(nextItems);
      setAnnSaveMsg('Announcement removed.');
      window.setTimeout(() => setAnnSaveMsg(null), 3000);
    } catch (err) {
      setAnnSaveErr(err instanceof Error ? err.message : 'Failed to remove announcement.');
    } finally {
      setSavingAnnouncements(false);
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

  const filteredAdminApps = useMemo(() => {
    const q = adminAppSearch.trim().toLowerCase();
    return studioAppsDraft.filter((app) => {
      if (adminAppCatFilter !== 'all' && app.category !== adminAppCatFilter) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.categoryLabel.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.appUrl.toLowerCase().includes(q)
      );
    });
  }, [studioAppsDraft, adminAppSearch, adminAppCatFilter]);

  const handleExportCsv = () => {
    if (activeTab === 'live') {
      downloadCsvFile(
        `strange-creation-live-devices-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Device ID', 'Player Tag', 'Online Now', 'Screen', 'Platform', 'Browser', 'Installed', 'Liked', 'Games Played', 'Escapes', 'Version', 'Last Seen'],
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
        `strange-creation-downloaders-${new Date().toISOString().slice(0, 10)}.csv`,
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
    } else if (activeTab === 'community') {
      downloadCsvFile(
        `strange-creation-subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Email', 'Subscribed At'],
        newsletterRows.map((row) => [row.email, formatTimestamp(row.createdAtMs)])
      );
    }
  };

  return (
    <div className="w-full max-w-6xl rounded-2xl border border-white/15 bg-[#080C18] shadow-[0_24px_90px_rgba(14,165,233,0.18)] text-slate-100 max-h-[92vh] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 sm:px-7 py-4 bg-[#05070E]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/35 text-sky-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
              STRANGE CREATION — Admin Console
            </p>
            <h2 className="text-lg sm:text-xl font-display font-bold text-white">
              Owner Dashboard — Downloaders, Projects &amp; Analytics
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {passcodeUnlocked && (
            <button
              type="button"
              onClick={handleLockDashboard}
              className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-amber-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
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
              className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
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
            <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/15 border border-sky-500/35 flex items-center justify-center text-sky-400">
              <KeyRound className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-display font-bold text-white">Enter Owner Code</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Enter your owner access code to view all downloaders, manage published apps, announcements, inbox messages &amp; analytics.
              </p>
            </div>

            {passwordError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-700/70 text-xs text-red-200">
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
                placeholder="Enter owner access code"
                autoComplete="current-password"
                autoFocus
                className="w-full pl-4 pr-11 py-3 rounded-xl border border-white/15 bg-black/70 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                aria-label={showPassword ? 'Hide code' : 'Show code'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={verifyingPassword || !passwordInput.trim()}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-all"
            >
              {verifyingPassword ? 'Verifying...' : 'Unlock Downloaders & Dashboard'}
            </button>
          </form>
        ) : !authReady ? (
          <div className="py-16 text-center text-sm text-slate-400 flex flex-col items-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-sky-400" />
            <span>Checking Studio Owner Session...</span>
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto py-10 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/15 border border-sky-500/35 flex items-center justify-center text-sky-400">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-display font-bold text-white">Verify Owner Google Session</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Access code verified! Confirm once with your owner Google account (<code className="text-slate-200">{OWNER_EMAIL}</code>) so Firestore streams all downloader records securely.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-700/70 text-xs text-amber-200">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              disabled={authLoading}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 transition-all"
            >
              {authLoading ? 'Opening Google Verification...' : 'Sign In with Google (Owner)'}
            </button>
          </div>
        ) : !isVerifiedOwner ? (
          <div className="max-w-md mx-auto py-10 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="text-lg font-display font-bold text-white">Access Restricted</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Signed in as <strong className="text-slate-200">{user.email}</strong>. Only the verified studio owner (<code className="text-slate-200">{OWNER_EMAIL}</code>) can access live downloader analytics and admin tools.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Switch Google Account
            </button>
          </div>
        ) : (
          <>
            {/* Verified Owner Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Verified Owner: <strong>{user.email}</strong> · Real-Time Firestore Active
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {syncNotice && <span className="text-emerald-300 font-medium">{syncNotice}</span>}
                <button
                  type="button"
                  onClick={() => void handleSyncCounters()}
                  disabled={syncingCounters}
                  className="px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
              {/* Total Downloaders (Highlighted!) */}
              <div className="rounded-xl border border-sky-500/40 bg-[#0B1224]/90 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-sky-300 font-semibold">
                  <span>All Downloaders</span>
                  <Download className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-display font-bold text-white tabular-nums">
                  {stats.totalDownloadersCount}
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {stats.confirmedDownloadersCount} confirmed · {stats.totalKnownDevices} devices · {stats.totalInstallEvents} events
                </div>
              </div>

              {/* Live Online Now */}
              <div className="rounded-xl border border-emerald-500/35 bg-[#0B1224]/90 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Live Online Now
                  </span>
                  <Radio className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-display font-bold text-white tabular-nums">
                  {stats.onlineCount}
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {stats.onlinePlaying} Playing · {stats.onlineMenu} Menu · {stats.onlineWeb} Web
                </div>
              </div>

              {/* Live Likes & Rating */}
              <div className="rounded-xl border border-white/10 bg-[#0B1224]/90 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Live Likes &amp; Rating</span>
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-display font-bold text-white tabular-nums">
                    {stats.totalLikes} ♥
                  </span>
                  <span className="text-xs font-mono text-amber-300 inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {stats.avgRating}/5 ({ratings.length})
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {newsletterRows.length} Subscribers · {contactRows.length} Messages
                </div>
              </div>

              {/* Gameplay & Platforms */}
              <div className="rounded-xl border border-white/10 bg-[#0B1224]/90 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Runs / Escapes / OS</span>
                  <Gamepad2 className="w-4 h-4 text-violet-400" />
                </div>
                <div className="flex items-center gap-3 text-base font-mono font-bold text-white pt-0.5 tabular-nums">
                  <span>{stats.totalGamesStarted} Runs</span>
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" />
                    {stats.totalEscapes}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                  {stats.androidCount}A / {stats.iosCount}iOS / {stats.desktopCount}PC · {stats.totalVisits} Visits
                </div>
              </div>
            </div>

            {/* Tab Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'downloads', label: `All Downloaders (${uniqueDownloaders.length})`, icon: <Download className="w-3.5 h-3.5" /> },
                    { id: 'apps', label: `Projects & Apps (${studioAppsDraft.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
                    { id: 'live', label: `Live Devices (${liveDevices.length})`, icon: <Radio className="w-3.5 h-3.5" /> },
                    { id: 'announcements', label: `Announcements (${announcementsDraft.length})`, icon: <Megaphone className="w-3.5 h-3.5" /> },
                    { id: 'community', label: `Inbox & Newsletter (${contactRows.length + newsletterRows.length})`, icon: <Mail className="w-3.5 h-3.5" /> },
                    { id: 'showcase', label: 'Trailer & Bio', icon: <Film className="w-3.5 h-3.5" /> },
                    { id: 'likesRatings', label: `Likes & Ratings (${ratings.length})`, icon: <Heart className="w-3.5 h-3.5" /> },
                    { id: 'monetization', label: 'Ads', icon: <DollarSign className="w-3.5 h-3.5" /> },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                      activeTab === t.id
                        ? 'bg-sky-500 border-sky-400 text-slate-950'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {(activeTab === 'live' || activeTab === 'downloads' || activeTab === 'likesRatings' || activeTab === 'community') && (
                <div className="flex flex-wrap items-center gap-2">
                  {activeTab !== 'community' && (
                    <>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Filter player, browser, device..."
                          className="pl-8 pr-3 py-1.5 rounded-lg border border-white/15 bg-black/60 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none w-44 sm:w-48"
                        />
                      </div>
                      <select
                        value={platformFilter}
                        onChange={(e) => setPlatformFilter(e.target.value as 'all' | DevicePlatform)}
                        className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-black/60 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
                      >
                        <option value="all">All Platforms</option>
                        <option value="android">Android</option>
                        <option value="ios">iPhone / iPad</option>
                        <option value="desktop">Desktop</option>
                        <option value="other">Other</option>
                      </select>
                    </>
                  )}
                  {(activeTab === 'live' || activeTab === 'downloads' || activeTab === 'community') && (
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      title="Export CSV"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>CSV</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* TAB: PROJECTS & APPS FULL CRUD */}
            {activeTab === 'apps' ? (
              <div className="space-y-5">
                {appsSaveErr && (
                  <div className="p-3 rounded-xl border border-red-700/70 bg-red-950/50 text-xs text-red-200">
                    {appsSaveErr}
                  </div>
                )}
                {appsSaveMsg && (
                  <div className="p-3 rounded-xl border border-emerald-700/70 bg-emerald-950/50 text-xs text-emerald-200">
                    {appsSaveMsg}
                  </div>
                )}

                <div className="grid lg:grid-cols-12 gap-5">
                  {/* Left: Add or Edit Form */}
                  <form
                    onSubmit={(e) => void handleSaveProjectForm(e)}
                    className="lg:col-span-6 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                          {editingAppId ? <Pencil className="w-4 h-4 text-sky-400" /> : <Plus className="w-4 h-4 text-sky-400" />}
                          <span>{editingAppId ? 'Edit Project' : 'Add Website, Game or App'}</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Changes save permanently to Cloud Firestore and appear on your Strange Creation website immediately.
                        </p>
                      </div>
                      {editingAppId && (
                        <button
                          type="button"
                          onClick={resetAppForm}
                          className="px-2.5 py-1 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-slate-300 font-medium">Project URL *</span>
                        <input
                          type="text"
                          value={appUrlDraft}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAppUrlDraft(val);
                            if (!appNameDraft.trim() && !editingAppId) {
                              const guessed = guessAppNameFromUrl(val);
                              if (guessed) setAppNameDraft(guessed);
                            }
                          }}
                          placeholder="https://... or #play-kalapur"
                          required
                          maxLength={400}
                          className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                        />
                      </label>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Project Name *</span>
                          <input
                            type="text"
                            value={appNameDraft}
                            onChange={(e) => setAppNameDraft(e.target.value)}
                            placeholder="e.g. STRANGE 11 AI"
                            required
                            maxLength={60}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Launch Status *</span>
                          <select
                            value={appStatusDraft}
                            onChange={(e) => setAppStatusDraft(e.target.value as StudioAppStatus)}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none cursor-pointer"
                          >
                            <option value="published">PUBLISHED (Live)</option>
                            <option value="coming_soon">Coming Soon</option>
                            <option value="in_development">In Development</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Category Type *</span>
                          <select
                            value={appCategoryDraft}
                            onChange={(e) => {
                              const nextCat = e.target.value as StudioAppCategory;
                              setAppCategoryDraft(nextCat);
                              setAppCategoryLabelDraft(formatCategoryLabel(nextCat));
                            }}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none cursor-pointer"
                          >
                            <option value="ai">Application (AI)</option>
                            <option value="game">Games</option>
                            <option value="web">Websites</option>
                            <option value="utility">Applications (Utility)</option>
                            <option value="creative">Applications (Creative)</option>
                            <option value="experimental">Experimental Projects</option>
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Display Category Label</span>
                          <input
                            type="text"
                            value={appCategoryLabelDraft}
                            onChange={(e) => setAppCategoryLabelDraft(e.target.value)}
                            placeholder="e.g. Horror Game"
                            maxLength={60}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>

                      {/* Thumbnail / Logo Upload */}
                      <div className="space-y-1.5">
                        <span className="text-slate-300 font-medium block">
                          Project Thumbnail / Logo (Upload Image or Paste URL)
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            value={appThumbDraft}
                            onChange={(e) => setAppThumbDraft(e.target.value)}
                            placeholder="Leave blank for studio artwork, or paste image URL"
                            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                          />
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => void handleImageFileSelect(e)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3 py-2 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Image</span>
                          </button>
                          {appThumbDraft && (
                            <button
                              type="button"
                              onClick={() => setAppThumbDraft('')}
                              className="px-2.5 py-2 rounded-lg border border-white/15 text-slate-400 hover:text-white cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Short Tagline</span>
                          <input
                            type="text"
                            value={appTaglineDraft}
                            onChange={(e) => setAppTaglineDraft(e.target.value)}
                            placeholder="Short subtitle"
                            maxLength={100}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Platforms</span>
                          <input
                            type="text"
                            value={appPlatformDraft}
                            onChange={(e) => setAppPlatformDraft(e.target.value)}
                            placeholder="Web, Android, iOS & PC"
                            maxLength={60}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">Developer / Publisher</span>
                          <input
                            type="text"
                            value={appDeveloperDraft}
                            onChange={(e) => setAppDeveloperDraft(e.target.value)}
                            maxLength={60}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-slate-300 font-medium">PWA / Download Link</span>
                          <input
                            type="text"
                            value={appPwaUrlDraft}
                            onChange={(e) => setAppPwaUrlDraft(e.target.value)}
                            placeholder="Defaults to Project URL"
                            maxLength={400}
                            className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-slate-300 font-medium">Description</span>
                        <textarea
                          rows={2}
                          value={appDescriptionDraft}
                          onChange={(e) => setAppDescriptionDraft(e.target.value)}
                          maxLength={360}
                          className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-slate-300 font-medium">
                          Key Features (1 per line — shown in Project Details)
                        </span>
                        <textarea
                          rows={2}
                          value={appFeaturesDraft}
                          onChange={(e) => setAppFeaturesDraft(e.target.value)}
                          placeholder="Feature 1&#10;Feature 2"
                          className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 focus:border-sky-500 focus:outline-none"
                        />
                      </label>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={appFeaturedDraft}
                            onChange={(e) => setAppFeaturedDraft(e.target.checked)}
                            className="w-4 h-4 accent-sky-500 rounded"
                          />
                          <span>Feature on Homepage</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setShowLivePreview((p) => !p)}
                          className="text-sky-400 hover:text-sky-300 text-xs font-medium cursor-pointer"
                        >
                          {showLivePreview ? 'Hide Preview' : 'Preview Card'}
                        </button>
                      </div>
                    </div>

                    {showLivePreview && (appNameDraft.trim() || appUrlDraft.trim()) && (
                      <div className="rounded-xl border border-sky-500/30 bg-black/50 p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-[11px] font-mono text-sky-400">
                          <span>LIVE CARD PREVIEW</span>
                          <span>{formatStatusLabel(appStatusDraft)}</span>
                        </div>
                        {appThumbDraft && (
                          <div className="aspect-video w-full rounded-lg overflow-hidden border border-white/10 bg-black">
                            <img src={appThumbDraft} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="font-display font-bold text-sm text-white">
                          {appNameDraft.trim() || 'Untitled Project'}
                        </div>
                        <div className="text-slate-400 line-clamp-2">
                          {appDescriptionDraft.trim() || 'Project description preview...'}
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingApps}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                      >
                        {savingApps
                          ? 'Saving...'
                          : editingAppId
                          ? 'Save Project Changes'
                          : 'Publish Project to Universe'}
                      </button>
                    </div>
                  </form>

                  {/* Right: Published Catalog Manager */}
                  <div className="lg:col-span-6 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h3 className="text-base font-display font-bold text-white">
                          Published Projects ({studioAppsDraft.length}/12)
                        </h3>
                        <p className="text-xs text-slate-400">
                          Edit links, upload logos, reorder, or delete any entry.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingApps}
                        onClick={() =>
                          void handleSaveAppsList(
                            DEFAULT_STUDIO_APPS,
                            'Catalog restored to THE CURSE OF KALAPUR & STRANGE 11 AI.'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-xs cursor-pointer disabled:opacity-50"
                      >
                        Reset to 2 Published
                      </button>
                    </div>

                    {/* Admin Search & Category Filter */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      <div className="relative flex-1 min-w-[160px]">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={adminAppSearch}
                          onChange={(e) => setAdminAppSearch(e.target.value)}
                          placeholder="Search projects..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-white/15 bg-black/60 text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                      <select
                        value={adminAppCatFilter}
                        onChange={(e) => setAdminAppCatFilter(e.target.value as 'all' | StudioAppCategory)}
                        className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-black/60 text-slate-200 cursor-pointer"
                      >
                        <option value="all">All Categories</option>
                        <option value="game">Games</option>
                        <option value="ai">AI Applications</option>
                        <option value="web">Websites</option>
                        <option value="utility">Utilities</option>
                        <option value="creative">Creative</option>
                        <option value="experimental">Experimental</option>
                      </select>
                    </div>

                    <div className="space-y-2.5 max-h-[28rem] overflow-y-auto pr-1">
                      {filteredAdminApps.map((app) => {
                        const actualIdx = studioAppsDraft.findIndex((x) => x.id === app.id);
                        return (
                          <div
                            key={app.id}
                            className={`p-3.5 rounded-xl border bg-black/50 flex items-start justify-between gap-3 text-xs ${
                              editingAppId === app.id ? 'border-sky-500' : 'border-white/10'
                            }`}
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display font-bold text-sm text-white">
                                  {app.name}
                                </span>
                                <span className="text-[11px] font-mono text-sky-400">
                                  {formatCategoryLabel(app.category, app.categoryLabel)}
                                </span>
                                <span className="text-[11px] font-mono text-emerald-400">
                                  · {formatStatusLabel(app.status)}
                                </span>
                              </div>
                              <div className="font-mono text-[11px] text-slate-400 truncate">
                                {app.appUrl}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={savingApps || actualIdx <= 0}
                                onClick={() => moveAppOrder(actualIdx, -1)}
                                className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer disabled:opacity-30"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={savingApps || actualIdx >= studioAppsDraft.length - 1}
                                onClick={() => moveAppOrder(actualIdx, 1)}
                                className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer disabled:opacity-30"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditApp(app)}
                                className="p-1.5 rounded hover:bg-sky-500/20 text-sky-400 cursor-pointer"
                                title="Edit Project"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={savingApps || studioAppsDraft.length <= 1}
                                onClick={() =>
                                  void handleSaveAppsList(
                                    studioAppsDraft.filter((row) => row.id !== app.id),
                                    `Removed "${app.name}" from catalog.`
                                  )
                                }
                                className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer disabled:opacity-30"
                                title="Delete Project"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'announcements' ? (
              <div className="space-y-5">
                {annSaveErr && (
                  <div className="p-3 rounded-xl border border-red-700/70 bg-red-950/50 text-xs text-red-200">
                    {annSaveErr}
                  </div>
                )}
                {annSaveMsg && (
                  <div className="p-3 rounded-xl border border-emerald-700/70 bg-emerald-950/50 text-xs text-emerald-200">
                    {annSaveMsg}
                  </div>
                )}

                <div className="grid lg:grid-cols-12 gap-5">
                  <form
                    onSubmit={(e) => void handleAddAnnouncement(e)}
                    className="lg:col-span-5 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-3 text-xs"
                  >
                    <h3 className="text-base font-display font-bold text-white border-b border-white/10 pb-2">
                      Publish Announcement or Launch Notice
                    </h3>
                    <label className="block space-y-1">
                      <span className="text-slate-300 font-medium">Headline *</span>
                      <input
                        type="text"
                        value={newAnnTitle}
                        onChange={(e) => setNewAnnTitle(e.target.value)}
                        placeholder="e.g. STRANGE 11 AI Live Update"
                        maxLength={100}
                        required
                        className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-slate-300 font-medium">Label</span>
                      <input
                        type="text"
                        value={newAnnBadge}
                        onChange={(e) => setNewAnnBadge(e.target.value)}
                        placeholder="Announcement / Upcoming Launch"
                        maxLength={32}
                        className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-slate-300 font-medium">Details *</span>
                      <textarea
                        rows={3}
                        value={newAnnBody}
                        onChange={(e) => setNewAnnBody(e.target.value)}
                        placeholder="Share real studio news or release notes..."
                        maxLength={300}
                        required
                        className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-slate-300 font-medium">Optional Link URL</span>
                      <input
                        type="text"
                        value={newAnnLink}
                        onChange={(e) => setNewAnnLink(e.target.value)}
                        placeholder="https://..."
                        maxLength={400}
                        className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-white font-mono"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={savingAnnouncements}
                      className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                    >
                      {savingAnnouncements ? 'Publishing...' : 'Publish Announcement'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-3">
                    <h3 className="text-base font-display font-bold text-white border-b border-white/10 pb-2">
                      Active Studio Announcements ({announcementsDraft.length}/8)
                    </h3>
                    {announcementsDraft.length === 0 ? (
                      <p className="text-xs text-slate-400 py-8 text-center">
                        No announcements published yet. Announcements appear on the homepage only when added here.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {announcementsDraft.map((item) => (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-xl border border-white/10 bg-black/50 flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="space-y-1">
                              <div className="text-sky-400 font-mono text-[11px]">
                                {item.badge} {item.dateLabel ? `· ${item.dateLabel}` : ''}
                              </div>
                              <div className="font-display font-bold text-sm text-white">{item.title}</div>
                              <p className="text-slate-300">{item.body}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteAnnouncement(item.id)}
                              className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : activeTab === 'community' ? (
              <div className="grid lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-3">
                  <h3 className="text-base font-display font-bold text-white border-b border-white/10 pb-2">
                    Contact Messages ({contactRows.length})
                  </h3>
                  {contactRows.length === 0 ? (
                    <p className="text-xs text-slate-400 py-8 text-center">
                      No contact inquiries submitted yet.
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {contactRows.map((msg) => (
                        <div key={msg.id} className="p-4 rounded-xl border border-white/10 bg-black/50 space-y-2 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-display font-bold text-sm text-white">{msg.subject}</div>
                              <div className="text-sky-300 font-mono text-[11px]">
                                {msg.name} · {msg.email} · {formatTimestamp(msg.createdAtMs)}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={deletingId === msg.id}
                              onClick={() => void handleDeleteCommunity('contactMessages', msg.id)}
                              className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-3">
                  <h3 className="text-base font-display font-bold text-white border-b border-white/10 pb-2">
                    Newsletter Subscribers ({newsletterRows.length})
                  </h3>
                  {newsletterRows.length === 0 ? (
                    <p className="text-xs text-slate-400 py-8 text-center">
                      No newsletter signups yet.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                      {newsletterRows.map((sub) => (
                        <div key={sub.id} className="p-3 rounded-xl border border-white/10 bg-black/50 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="font-mono text-white truncate">{sub.email}</div>
                            <div className="text-[11px] text-slate-500">{formatTimestamp(sub.createdAtMs)}</div>
                          </div>
                          <button
                            type="button"
                            disabled={deletingId === sub.id}
                            onClick={() => void handleDeleteCommunity('newsletterSubscribers', sub.id)}
                            className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === 'monetization' ? (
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
                      {adsLiveActive ? 'Google AdSense Active on Website' : 'Google AdSense Not Configured Yet'}
                    </div>
                    <p className="text-slate-300">
                      {adsLiveActive
                        ? `Serving real Google AdSense units for ${monetizationConfig.publisherId} on the homepage.`
                        : 'Add your Google AdSense Publisher ID and Ad Slot IDs below once approved.'}
                    </p>
                  </div>
                  <a
                    href="https://adsense.google.com/start/"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-100 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Open Google AdSense</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid lg:grid-cols-12 gap-5">
                  <form
                    onSubmit={(e) => void handleSaveMonetization(e)}
                    className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <h3 className="text-base font-display font-bold text-white">AdSense Monetization Settings</h3>
                        <p className="text-xs text-slate-400">Synced securely to Cloud Firestore</p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={adsEnabledDraft}
                          onChange={(e) => {
                            setAdsEnabledDraft(e.target.checked);
                            setAdsSaveError(null);
                            setAdsSaveMessage(null);
                          }}
                          className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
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
                        <span className="text-slate-300 font-medium">Google AdSense Publisher ID</span>
                        <input
                          type="text"
                          value={publisherIdDraft}
                          onChange={(e) => setPublisherIdDraft(e.target.value)}
                          placeholder="ca-pub-1234567890123456"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                        />
                      </label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block space-y-1.5">
                          <span className="text-slate-300 font-medium">Primary Ad Slot ID</span>
                          <input
                            type="text"
                            value={landingBannerSlotDraft}
                            onChange={(e) => setLandingBannerSlotDraft(e.target.value)}
                            placeholder="1234567890"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-slate-300 font-medium">Secondary Ad Slot ID</span>
                          <input
                            type="text"
                            value={landingMidSlotDraft}
                            onChange={(e) => setLandingMidSlotDraft(e.target.value)}
                            placeholder="0987654321"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-slate-500">Tracked inside your Google AdSense account.</span>
                      <button
                        type="submit"
                        disabled={savingAds}
                        className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {savingAds ? 'Saving...' : 'Save Ad Settings'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-4">
                    <h3 className="text-base font-display font-bold text-white">Your ads.txt Line</h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyAdsTxt()}
                        className="px-2.5 py-1 rounded border border-white/15 bg-white/[0.05] text-[11px] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedAdsTxt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedAdsTxt ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadAdsTxt}
                        className="px-2.5 py-1 rounded border border-white/15 bg-white/[0.05] text-[11px] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </button>
                    </div>
                    <pre className="p-2.5 rounded-lg bg-black border border-white/10 text-[11px] font-mono text-slate-300 overflow-x-auto">
                      {adsTxtContent}
                    </pre>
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
                  <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-4">
                    <h3 className="text-base font-display font-bold text-white border-b border-white/10 pb-3 flex items-center gap-2">
                      <Film className="w-4 h-4 text-sky-400" />
                      <span>Website Official Trailer Video</span>
                    </h3>
                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1.5">
                        <span className="text-slate-300 font-medium">Trailer Video URL (YouTube / MP4)</span>
                        <input
                          type="text"
                          value={trailerUrlDraft}
                          onChange={(e) => setTrailerUrlDraft(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=... or .mp4"
                          className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100 font-mono"
                        />
                        <span className="block text-[11px] font-mono text-slate-500">
                          Mode: {parseTrailerVideoUrl(trailerUrlDraft).type}
                        </span>
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-slate-300 font-medium">Trailer Heading</span>
                        <input
                          type="text"
                          value={trailerTitleDraft}
                          onChange={(e) => setTrailerTitleDraft(e.target.value)}
                          maxLength={100}
                          className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100"
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-slate-300 font-medium">Trailer Caption</span>
                        <textarea
                          rows={3}
                          value={trailerCaptionDraft}
                          onChange={(e) => setTrailerCaptionDraft(e.target.value)}
                          maxLength={240}
                          className="w-full px-3.5 py-2 rounded-lg border border-white/15 bg-black/70 text-slate-100"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0B1224]/80 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                        <Link2 className="w-4 h-4 text-sky-400" />
                        <span>End-of-Page Link in Bio</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          if (bioLinksDraft.length >= 8) return;
                          setBioLinksDraft((prev) => [
                            ...prev,
                            {
                              id: `custom_${Date.now().toString(36)}`,
                              label: 'New Official Link',
                              subtitle: 'Strange Creation',
                              url: 'https://www.youtube.com/@MRSTRANGE1229',
                              icon: 'link',
                            },
                          ]);
                        }}
                        disabled={bioLinksDraft.length >= 8}
                        className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] text-slate-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5 text-sky-400" />
                        <span>Add Link ({bioLinksDraft.length}/8)</span>
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-slate-300 font-medium">Bio Title</span>
                        <input
                          type="text"
                          value={bioHeadingDraft}
                          onChange={(e) => setBioHeadingDraft(e.target.value)}
                          maxLength={80}
                          className="w-full px-3 py-2 rounded-lg border border-white/15 bg-black/70 text-white"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-slate-300 font-medium">Handle</span>
                        <input
                          type="text"
                          value={bioHandleDraft}
                          onChange={(e) => setBioHandleDraft(e.target.value)}
                          maxLength={48}
                          className="w-full px-3 py-2 rounded-lg border border-white/15 bg-black/70 text-white font-mono"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1 text-xs">
                      <span className="text-slate-300 font-medium">Tagline</span>
                      <input
                        type="text"
                        value={bioTaglineDraft}
                        onChange={(e) => setBioTaglineDraft(e.target.value)}
                        maxLength={200}
                        className="w-full px-3 py-2 rounded-lg border border-white/15 bg-black/70 text-white"
                      />
                    </label>

                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      {bioLinksDraft.map((item, idx) => (
                        <div key={item.id} className="p-3 rounded-xl border border-white/10 bg-black/50 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-slate-400">Link #{idx + 1}</span>
                            <div className="flex items-center gap-2">
                              <select
                                value={item.icon}
                                onChange={(e) => {
                                  const icon = e.target.value as BioLinkIcon;
                                  setBioLinksDraft((prev) =>
                                    prev.map((row, rIdx) => (rIdx === idx ? { ...row, icon } : row))
                                  );
                                }}
                                className="px-2 py-1 rounded border border-white/15 bg-black text-slate-200 text-[11px]"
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
                                onClick={() => setBioLinksDraft((prev) => prev.filter((_, rIdx) => rIdx !== idx))}
                                className="p-1 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer"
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
                              maxLength={60}
                              className="px-2.5 py-1.5 rounded border border-white/15 bg-black text-white"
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
                              maxLength={100}
                              className="px-2.5 py-1.5 rounded border border-white/15 bg-black text-slate-300"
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
                            maxLength={400}
                            className="w-full px-2.5 py-1.5 rounded border border-white/15 bg-black text-slate-200 font-mono text-[11px]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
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
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-slate-300 text-xs cursor-pointer"
                      >
                        Reset Defaults
                      </button>
                      <button
                        type="submit"
                        disabled={savingShowcase}
                        className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                      >
                        {savingShowcase ? 'Publishing...' : 'Save Trailer & Bio'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            ) : loadingData ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Loading real-time Firestore records...
              </div>
            ) : activeTab === 'live' ? (
              <div className="space-y-3">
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
                      className={`px-3 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                        deviceFilter === f.id
                          ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                          : 'bg-white/[0.04] border-white/10 text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredLiveDevices.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#0B1224]/70 p-10 text-center text-xs sm:text-sm text-slate-400">
                    No matching live devices found yet.
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 overflow-x-auto bg-[#0B1224]/70">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-black/40 text-slate-400 font-mono uppercase text-[11px]">
                          <th className="py-3 px-4">Live Status</th>
                          <th className="py-3 px-4">Player / Device</th>
                          <th className="py-3 px-4">Platform &amp; Browser</th>
                          <th className="py-3 px-4">App &amp; Like</th>
                          <th className="py-3 px-4">Runs / Escapes</th>
                          <th className="py-3 px-4">Last Seen</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {filteredLiveDevices.map((d) => {
                          const isOnline = nowMs - d.lastSeenAtMs <= ONLINE_WINDOW_MS;
                          return (
                            <tr key={d.id} className="hover:bg-white/[0.03]">
                              <td className="py-3 px-4 whitespace-nowrap">
                                {isOnline ? (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-600/60 text-emerald-300 text-[11px] font-mono">
                                    LIVE · {formatScreenLabel(d.currentScreen)}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-white/15 text-slate-400 text-[11px] font-mono">
                                    Offline ({formatScreenLabel(d.currentScreen)})
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-white">
                                  {d.playerTag ? d.playerTag : <span className="text-slate-400">Anonymous Player</span>}
                                </div>
                                <div className="font-mono text-[11px] text-slate-500">
                                  {d.deviceClientId.slice(0, 14)} · v{d.appVersion}
                                </div>
                              </td>
                              <td className="py-3 px-4 space-y-1">
                                <div>
                                  <PlatformBadge platform={d.platform} />
                                </div>
                                <div className="text-slate-400 text-[11px]">{d.browser}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {d.isInstalled || d.isStandalone ? (
                                    <span className="px-2 py-0.5 rounded bg-sky-950/70 border border-sky-700/60 text-sky-200 text-[11px] font-mono">
                                      {d.isStandalone ? 'Installed App' : 'Installed'}
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-slate-400 text-[11px] font-mono">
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
                              <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap tabular-nums">
                                {d.gamesPlayed} Runs / {d.escapesCount} Esc
                              </td>
                              <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                                {formatRelativeAgo(d.lastSeenAtMs, nowMs)}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => void handleDelete('liveDevices', d.id)}
                                  disabled={deletingId === d.id}
                                  className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer disabled:opacity-40"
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
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/40 bg-sky-950/20 px-4 py-3 text-xs">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-slate-200 font-medium">Total Downloaders:</span>
                    <span className="text-2xl font-display font-bold text-white tabular-nums">
                      {stats.totalDownloadersCount}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-300 tabular-nums">
                    <span className="text-emerald-300">Confirmed: {stats.confirmedDownloadersCount}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-amber-200">Click-Only: {stats.clickedOnlyDownloadersCount}</span>
                    <span className="text-slate-600">·</span>
                    <span>Android: {stats.downloadersAndroid}</span>
                    <span className="text-slate-600">·</span>
                    <span>iPhone/iPad: {stats.downloadersIos}</span>
                    <span className="text-slate-600">·</span>
                    <span>Desktop: {stats.downloadersDesktop}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">Events: {downloads.length}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDownloaderView('unique')}
                      className={`px-3 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        downloaderView === 'unique'
                          ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                          : 'bg-white/[0.04] border-white/10 text-slate-300'
                      }`}
                    >
                      All Unique Downloaders ({uniqueDownloaders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDownloaderView('events')}
                      className={`px-3 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        downloaderView === 'events'
                          ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                          : 'bg-white/[0.04] border-white/10 text-slate-300'
                      }`}
                    >
                      All Install Event Logs ({downloads.length})
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Combines confirmed installs &amp; launches across Android, iOS, and PC.
                  </span>
                </div>

                {downloaderView === 'unique' ? (
                  filteredUniqueDownloaders.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#0B1224]/70 p-10 text-center text-xs sm:text-sm text-slate-400">
                      No downloaders recorded yet. Once visitors install or launch the app, they appear here in real time.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/10 overflow-x-auto bg-[#0B1224]/70">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-black/40 text-slate-400 font-mono uppercase text-[11px]">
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
                        <tbody className="divide-y divide-white/10">
                          {filteredUniqueDownloaders.map((row, idx) => (
                            <tr key={row.deviceClientId} className="hover:bg-white/[0.03]">
                              <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">#{idx + 1}</td>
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
                              <td className="py-3 px-4 text-slate-300">{row.browser}</td>
                              <td className="py-3 px-4 font-mono text-slate-300 text-[11px]">
                                {row.playerTag && (
                                  <span className="text-amber-300 font-sans font-semibold mr-1.5">
                                    {row.playerTag}
                                  </span>
                                )}
                                <span className="text-slate-400">{row.deviceClientId.slice(0, 14)}</span>
                                {row.isOnline && (
                                  <span className="ml-1.5 text-emerald-400 font-bold">● LIVE</span>
                                )}
                              </td>
                              <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">{row.eventCount}</td>
                              <td className="py-3 px-4 font-mono text-slate-300">v{row.appVersion}</td>
                              <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                                {formatTimestamp(row.latestAtMs)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                ) : filteredDownloadEvents.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#0B1224]/70 p-10 text-center text-xs sm:text-sm text-slate-400">
                    No raw download event logs recorded yet.
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 overflow-x-auto bg-[#0B1224]/70">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-black/40 text-slate-400 font-mono uppercase text-[11px]">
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
                      <tbody className="divide-y divide-white/10">
                        {filteredDownloadEvents.map((row, idx) => (
                          <tr key={row.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">#{idx + 1}</td>
                            <td className="py-3 px-4">
                              <PlatformBadge platform={row.platform} />
                            </td>
                            <td className="py-3 px-4 font-medium text-slate-200">
                              {formatInstallType(row.installType)}
                              {row.playerTag && (
                                <span className="ml-2 text-amber-300 font-mono text-[11px]">
                                  ({row.playerTag})
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-300">{row.browser}</td>
                            <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                              {row.deviceClientId.slice(0, 14)}
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-300">v{row.appVersion}</td>
                            <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                              {formatTimestamp(row.createdAtMs)}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => void handleDelete('downloads', row.id)}
                                disabled={deletingId === row.id}
                                className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer disabled:opacity-40"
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
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-display font-bold text-white inline-flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                    <span>All Live Likes ({stats.totalLikes} Total · {filteredLikedDevices.length} Matching Devices)</span>
                  </h3>
                  {filteredLikedDevices.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#0B1224]/70 p-6 text-center text-xs text-slate-400">
                      No matching device likes yet.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredLikedDevices.map((d) => (
                        <div
                          key={d.id}
                          className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-3.5 space-y-1 text-xs"
                        >
                          <div className="font-semibold text-white">{d.playerTag || 'Studio Fan'}</div>
                          <div className="flex items-center gap-2">
                            <PlatformBadge platform={d.platform} />
                            <span className="text-slate-400">{d.browser}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 border-t border-white/10 pt-5">
                  <h3 className="text-sm font-display font-bold text-white inline-flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>Star Ratings &amp; Reviews ({filteredRatings.length})</span>
                  </h3>
                  {filteredRatings.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#0B1224]/70 p-8 text-center text-xs text-slate-400">
                      No ratings synced yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredRatings.map((row) => (
                        <div
                          key={row.id}
                          className="rounded-xl border border-white/10 bg-[#0B1224]/70 p-4 flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-amber-300 font-bold">{row.stars}/5 ★</span>
                              <span className="text-white font-semibold">{row.playerTag || 'Anonymous'}</span>
                              <PlatformBadge platform={row.platform} />
                            </div>
                            <p className="text-slate-300">{row.comment || 'No comment'}</p>
                            <div className="text-[11px] text-slate-500">{formatTimestamp(row.createdAtMs)}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDelete('ratings', row.id)}
                            disabled={deletingId === row.id}
                            className="p-1.5 rounded hover:bg-red-950 text-slate-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
  initialTab = 'downloads',
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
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
