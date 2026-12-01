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
  Users,
  CheckCircle2,
  KeyRound,
  Eye,
  EyeOff,
  DollarSign,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { auth, googleProvider, OWNER_EMAIL } from '../firebase';
import {
  DownloadEventRecord,
  PlayerRatingRecord,
  DevicePlatform,
  subscribeOwnerDownloads,
  subscribeOwnerRatings,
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

const OWNER_PASSCODE_SHA256 = 'e5f0b505e016aa4870718754048ae3d5be0305b7b595a14cebf7e633d0c08062';
const OWNER_UNLOCK_SESSION_KEY = 'kalapur_owner_unlocked_v2';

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
  // Fallback FNV-1a 32-bit digest for non-secure HTTP LAN contexts without subtle crypto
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

const OwnerDashboardContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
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

  const [downloads, setDownloads] = useState<DownloadEventRecord[]>([]);
  const [ratings, setRatings] = useState<PlayerRatingRecord[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [activeTab, setActiveTab] = useState<'downloads' | 'ratings' | 'monetization'>('downloads');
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

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isVerifiedOwner = Boolean(
    passcodeUnlocked && user && user.email === OWNER_EMAIL && user.emailVerified
  );

  useEffect(() => {
    if (!isVerifiedOwner) {
      setDownloads([]);
      setRatings([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setDataError(null);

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

    return () => {
      unsubDownloads();
      unsubRatings();
      unsubMonetization();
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
          // ignore storage unavailability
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
      const msg = err instanceof Error ? err.message : 'Google Sign-In cancelled or blocked.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth).catch(() => {});
    handleLockDashboard();
    setDataError(null);
  };

  const handleDelete = async (col: 'downloads' | 'ratings', docId: string) => {
    setDeletingId(docId);
    try {
      await deleteOwnerRecord(col, docId);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingId(null);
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
      // Clipboard fallback ignored if permission denied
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

  const stats = useMemo(() => {
    const uniqueDevices = new Set(downloads.map((d) => d.deviceClientId)).size;
    const confirmedInstalls = downloads.filter(
      (d) =>
        d.installType === 'pwa_installed' ||
        d.installType === 'install_prompt_accepted' ||
        d.installType === 'standalone_launch'
    ).length;
    const androidCount = downloads.filter((d) => d.platform === 'android').length;
    const iosCount = downloads.filter((d) => d.platform === 'ios').length;
    const desktopCount = downloads.filter((d) => d.platform === 'desktop').length;
    const avgRating =
      ratings.length > 0
        ? (ratings.reduce((acc, r) => acc + r.stars, 0) / ratings.length).toFixed(1)
        : '—';
    return {
      totalEvents: downloads.length,
      confirmedInstalls,
      uniqueDevices,
      androidCount,
      iosCount,
      desktopCount,
      avgRating,
    };
  }, [downloads, ratings]);

  const filteredDownloads = useMemo(() => {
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

  return (
    <div className="w-full max-w-5xl rounded-2xl border border-stone-800 bg-[#0b0c12] shadow-2xl text-stone-100 max-h-[92vh] flex flex-col overflow-hidden">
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
              Owner Dashboard — Downloaders &amp; Reviews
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
                Enter the studio owner password to unlock Strange Creation download analytics &amp; reviews.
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
                <code className="text-stone-200">{OWNER_EMAIL}</code> ) to inspect live app
                downloads, device platforms, and player ratings.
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
              access downloader logs and player feedback.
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
                  Verified Owner: <strong>{user.email}</strong> (Live Firestore Sync Active)
                </span>
              </div>
              <span className="text-[11px] text-stone-400">
                Note: Browsers log anonymous device IDs, OS &amp; install events — never private PII.
              </span>
            </div>

            {dataError && (
              <div className="p-3.5 rounded-xl border border-red-700/70 bg-red-950/50 text-xs text-red-200 break-words">
                {dataError}
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Unique Devices</span>
                  <Users className="w-4 h-4 text-red-400" />
                </div>
                <div className="text-2xl font-serif font-bold text-white tabular-nums">
                  {stats.uniqueDevices}
                </div>
                <div className="text-[11px] text-stone-500">
                  {stats.totalEvents} total install events
                </div>
              </div>

              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Confirmed Installs</span>
                  <Download className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-serif font-bold text-white tabular-nums">
                  {stats.confirmedInstalls}
                </div>
                <div className="text-[11px] text-stone-500">
                  PWA prompt / standalone launches
                </div>
              </div>

              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Platforms</span>
                  <Smartphone className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-sm sm:text-base font-mono font-bold text-white pt-1">
                  {stats.androidCount}A / {stats.iosCount}iOS / {stats.desktopCount}PC
                </div>
                <div className="text-[11px] text-stone-500">Android • iPhone • Desktop</div>
              </div>

              <div className="rounded-xl border border-stone-800 bg-stone-950/80 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span>Player Rating</span>
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                </div>
                <div className="text-2xl font-serif font-bold text-white tabular-nums">
                  {stats.avgRating} / 5
                </div>
                <div className="text-[11px] text-stone-500">
                  {ratings.length} submitted review{ratings.length === 1 ? '' : 's'}
                </div>
              </div>
            </div>

            {/* Filter & Tab Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('downloads')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'downloads'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  Downloaders ({downloads.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ratings')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'ratings'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  Player Ratings ({ratings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('monetization')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeTab === 'monetization'
                      ? 'bg-red-700 border-red-500 text-white'
                      : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Ads &amp; Earnings</span>
                </button>
              </div>

              {activeTab !== 'monetization' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filter browser, device, note..."
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-stone-800 bg-stone-950 text-xs text-stone-100 placeholder:text-stone-600 focus:border-red-500 focus:outline-none w-48 sm:w-56"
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
                        Connect your live website domain (custom domains like <code className="text-stone-200">.com</code> / <code className="text-stone-200">.in</code> get reviewed smoothly because AdSense verifies <code className="text-stone-200">/ads.txt</code> on the root domain).
                      </li>
                      <li>
                        Once approved, create 1–2 responsive <strong className="text-white">Display Ad Units</strong> and paste your IDs on the left.
                      </li>
                      <li>
                        Ads automatically avoid overlapping active 3D horror gameplay so FPS stays smooth at 90 FPS and accidental clicks never trigger penalties.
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
            ) : loadingData ? (
              <div className="py-12 text-center text-xs text-stone-400">
                Loading real Firestore records...
              </div>
            ) : activeTab === 'downloads' ? (
              filteredDownloads.length === 0 ? (
                <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-10 text-center text-xs sm:text-sm text-stone-400">
                  No downloader records recorded yet. Once players install the PWA or open the
                  installed app while online, their real device activity appears here automatically.
                </div>
              ) : (
                <div className="rounded-xl border border-stone-800 overflow-x-auto bg-stone-950/60">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-stone-800 bg-stone-900/60 text-stone-400 font-mono uppercase text-[11px]">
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
                      {filteredDownloads.map((row) => (
                        <tr key={row.id} className="hover:bg-stone-900/40">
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
              )
            ) : filteredRatings.length === 0 ? (
              <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-10 text-center text-xs sm:text-sm text-stone-400">
                No player ratings synced yet. Ratings submitted via Rate Us while online appear here
                automatically.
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
          </>
        )}
      </div>
    </div>
  );
};

export const OwnerDashboardModal: React.FC<OwnerDashboardModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Strange Creation Owner Dashboard"
    >
      <DashboardErrorBoundary>
        <OwnerDashboardContent onClose={onClose} />
      </DashboardErrorBoundary>
    </div>
  );
};
