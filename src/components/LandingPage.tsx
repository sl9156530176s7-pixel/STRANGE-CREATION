import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Download,
  RefreshCw,
  ShieldCheck,
  Lock,
  Sparkles,
  Wifi,
  WifiOff,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Menu,
  Youtube,
  ExternalLink,
  Info,
  Gamepad2,
  Star,
  Heart,
  Link2,
  Copy,
  Check,
  Film,
  Globe,
  Pencil,
  Plus,
  Bot,
  ArrowUpRight,
  Search,
  Megaphone,
  Mail,
  Send,
  FileText,
  Users,
  Layers,
  Smartphone,
  Monitor,
  FileDown,
} from 'lucide-react';
import { TrailerPlayer } from './TrailerPlayer';
import { SavedPlayerRating } from './RateUsModal';
import { AdSenseBanner } from './AdSenseBanner';
import {
  PWAInstallTargetApp,
  DownloadOptionKey,
  downloadWebLauncherFile,
} from './PWAInstallModal';
import { ProjectDetailsModal } from './ProjectDetailsModal';
import { TermsModal } from './TermsModal';
import { MonetizationConfig } from '../services/monetizationService';
import { BioLinkIcon, BioLinkItem, ShowcaseConfig } from '../services/showcaseService';
import {
  StudioAppItem,
  formatCategoryLabel,
  formatStatusLabel,
} from '../services/studioCatalogService';
import {
  AnnouncementItem,
  subscribeNewsletterEmail,
  submitContactMessage,
} from '../services/communityService';
import { SiteStatsRecord } from '../services/analyticsService';
import { GAME_VERSION, GAME_RELEASE_DATE, RELEASE_CHANGELOG } from '../game/version';
import strangeCreationLogoImg from '../assets/images/strange_creation_logo_1797007513575.jpg';
import strangeCreationHeroImg from '../assets/images/strange_creation_hero_banner_1797007514140.jpg';
import kalapurCoverImg from '../assets/images/kalapur_official_logo_1793628694332.jpg';
import strange11CoverImg from '../assets/images/strange_11_cover_1797008090407.jpg';
import studioToolsCoverImg from '../assets/images/studio_tools_cover_1797008090972.jpg';

interface ScreenshotItem {
  id: string;
  category: string;
  title: string;
  caption: string;
  src: string;
}

const BASE_URL = import.meta.env.BASE_URL;
const STRANGE_11_URL = 'https://sl9156530176s7-pixel.github.io/strange-11/';

const GALLERY_ITEMS: ScreenshotItem[] = [
  {
    id: 'poster',
    category: 'Official Key Art',
    title: 'The Curse of Kalapur — Key Art',
    caption: 'Enter the four-floor ancestral Kalapur Haveli and survive until dawn.',
    src: `${BASE_URL}screenshots/poster-wide.jpg`,
  },
  {
    id: 'gameplay',
    category: '3D Gameplay',
    title: 'Flashlight Exploration & Locked Drawers',
    caption: 'Search darkened corridors, unlock teakwood doors, and recover brass keys inside desk drawers.',
    src: `${BASE_URL}screenshots/gameplay-haveli.jpg`,
  },
  {
    id: 'character',
    category: 'Antagonists',
    title: 'Tatya Vinchu & The Kalapur Ghost',
    caption: 'Choose your antagonist before starting and listen carefully for footsteps echoing on the staircase.',
    src: `${BASE_URL}screenshots/character-tatya.jpg`,
  },
  {
    id: 'environment',
    category: 'Environment',
    title: 'Sacred Puja Mantra Sanctuary',
    caption: 'The golden Puja Shrine wards off the roaming ghost on the ground floor.',
    src: `${BASE_URL}screenshots/environment-sanctum.jpg`,
  },
  {
    id: 'action',
    category: 'Escape Action',
    title: 'Subterranean River Crypt',
    caption: 'Unlock one of four escape routes: Courtyard Gate, Walk-In Mumbai Bus, Underground Boat, or Alien UFO Beam.',
    src: `${BASE_URL}screenshots/action-escape.jpg`,
  },
];

type CatalogFilter = 'all' | 'game' | 'ai' | 'web_tools' | 'experimental';

interface LandingPageProps {
  onPlayGame: () => void;
  onContinueGame: () => void;
  hasSave: boolean;
  onInstallClick: () => void;
  onInstallAppTarget: (target: PWAInstallTargetApp) => void;
  canPromptInstall: boolean;
  isInstalled: boolean;
  isStandalone: boolean;
  isOnline: boolean;
  swReady: boolean;
  updateAvailable: boolean;
  checkingUpdate: boolean;
  updateStatusMessage: string;
  onCheckUpdates: () => void;
  onApplyUpdate: () => void;
  onRateClick: () => void;
  savedRating: SavedPlayerRating | null;
  liked: boolean;
  onToggleLike: () => void;
  siteStats: SiteStatsRecord;
  onOpenOwnerDashboard: () => void;
  onOpenDownloaders: () => void;
  onOpenTrailerBioEditor: () => void;
  onOpenAddAppForm: () => void;
  monetizationConfig: MonetizationConfig;
  showcaseConfig: ShowcaseConfig;
  studioApps: StudioAppItem[];
  announcements: AnnouncementItem[];
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onPlayGame,
  onContinueGame,
  hasSave,
  onInstallClick,
  onInstallAppTarget,
  canPromptInstall,
  isInstalled,
  isStandalone,
  isOnline,
  swReady,
  updateAvailable,
  checkingUpdate,
  updateStatusMessage,
  onCheckUpdates,
  onApplyUpdate,
  onRateClick,
  savedRating,
  liked,
  onToggleLike,
  siteStats,
  onOpenOwnerDashboard,
  onOpenDownloaders,
  onOpenTrailerBioEditor,
  onOpenAddAppForm,
  monetizationConfig,
  showcaseConfig,
  studioApps,
  announcements,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<StudioAppItem | null>(null);
  const [copiedBioLink, setCopiedBioLink] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterPending, setNewsletterPending] = useState(false);
  const [newsletterFeedback, setNewsletterFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactPending, setContactPending] = useState(false);
  const [contactFeedback, setContactFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Compute ONLY non-empty categories dynamically (Strictly zero empty categories)
  const availableCategories = useMemo(() => {
    const gamesCount = studioApps.filter((a) => a.category === 'game').length;
    const aiCount = studioApps.filter((a) => a.category === 'ai').length;
    const webToolsCount = studioApps.filter(
      (a) => a.category === 'web' || a.category === 'utility' || a.category === 'creative'
    ).length;
    const experimentalCount = studioApps.filter((a) => a.category === 'experimental').length;

    const tabs: Array<{ id: CatalogFilter; label: string; count: number }> = [
      { id: 'all', label: 'All Projects', count: studioApps.length },
    ];
    if (gamesCount > 0) tabs.push({ id: 'game', label: 'Games', count: gamesCount });
    if (aiCount > 0) tabs.push({ id: 'ai', label: 'Applications', count: aiCount });
    if (webToolsCount > 0) tabs.push({ id: 'web_tools', label: 'Websites & Tools', count: webToolsCount });
    if (experimentalCount > 0) {
      tabs.push({ id: 'experimental', label: 'Experimental', count: experimentalCount });
    }
    return tabs;
  }, [studioApps]);

  // Reset filter to 'all' if current tab disappears dynamically
  useEffect(() => {
    if (!availableCategories.some((t) => t.id === catalogFilter)) {
      setCatalogFilter('all');
    }
  }, [availableCategories, catalogFilter]);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  const matchesSearch = (app: StudioAppItem, q: string) => {
    if (!q) return true;
    const haystack = [
      app.name,
      app.category,
      formatCategoryLabel(app.category, app.categoryLabel),
      formatStatusLabel(app.status),
      app.tagline,
      app.description,
      app.developer,
      app.founder,
      app.platformLabel,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  };

  const searchResults = useMemo(() => {
    if (!trimmedSearch) return [];
    return studioApps.filter((app) => matchesSearch(app, trimmedSearch));
  }, [studioApps, trimmedSearch]);

  const filteredApps = useMemo(() => {
    const byCategory = studioApps.filter((app) => {
      if (catalogFilter === 'all') return true;
      if (catalogFilter === 'game') return app.category === 'game';
      if (catalogFilter === 'ai') return app.category === 'ai';
      if (catalogFilter === 'experimental') return app.category === 'experimental';
      return app.category === 'web' || app.category === 'utility' || app.category === 'creative';
    });
    if (!trimmedSearch) return byCategory;
    return byCategory.filter((app) => matchesSearch(app, trimmedSearch));
  }, [studioApps, catalogFilter, trimmedSearch]);

  const handleCopyBioLink = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#link-in-bio`;
      await navigator.clipboard.writeText(url);
      setCopiedBioLink(true);
      window.setTimeout(() => setCopiedBioLink(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const renderBioIcon = (icon: BioLinkIcon) => {
    switch (icon) {
      case 'youtube':
        return <Youtube className="w-5 h-5 text-red-400 shrink-0" />;
      case 'instagram':
        return <Globe className="w-5 h-5 text-violet-400 shrink-0" />;
      case 'game':
        return <Gamepad2 className="w-5 h-5 text-sky-400 shrink-0" />;
      case 'trailer':
        return <Film className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'download':
        return <Download className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'github':
        return <ExternalLink className="w-5 h-5 text-slate-300 shrink-0" />;
      default:
        return <Link2 className="w-5 h-5 text-sky-400 shrink-0" />;
    }
  };

  const handleBioLinkClick = (item: BioLinkItem) => {
    const target = item.url.trim();
    if (target === '#play-game') {
      onPlayGame();
      return;
    }
    if (target === '#install-app') {
      if (isInstalled || isStandalone) {
        onPlayGame();
      } else {
        onInstallClick();
      }
      return;
    }
    if (target === '#trailer') {
      scrollToSection('trailer');
      return;
    }
    if (target === '#rate') {
      onRateClick();
      return;
    }
    if (target.startsWith('#')) {
      scrollToSection(target.slice(1));
    }
  };

  const handleAppPwaAction = (app: StudioAppItem, preferredOption?: DownloadOptionKey) => {
    const dlUrl = app.pwaDownloadUrl.trim();
    if (dlUrl === '#install-kalapur' || app.appUrl === '#play-kalapur') {
      onInstallClick();
      return;
    }
    const resolvedUrl = dlUrl || app.appUrl;
    if (preferredOption === 'launcher') {
      downloadWebLauncherFile(app.name, resolvedUrl);
    }
    onInstallAppTarget({
      name: app.name,
      url: resolvedUrl,
      isExternal: true,
      preferredOption,
    });
  };

  const resolveAppVisual = (app: StudioAppItem): { src: string; alt: string; accent: string } => {
    if (app.thumbnailUrl && app.thumbnailUrl.trim()) {
      return {
        src: app.thumbnailUrl.trim(),
        alt: `${app.name} artwork`,
        accent: app.category === 'game' ? 'text-violet-300' : 'text-sky-400',
      };
    }
    if (app.appUrl === '#play-kalapur' || app.category === 'game') {
      return {
        src: kalapurCoverImg,
        alt: `${app.name} Horror Game cover art`,
        accent: 'text-violet-300',
      };
    }
    if (app.category === 'ai') {
      return {
        src: strange11CoverImg,
        alt: `${app.name} Artificial Intelligence application artwork`,
        accent: 'text-sky-400',
      };
    }
    return {
      src: studioToolsCoverImg,
      alt: `${app.name} digital application artwork`,
      accent: 'text-indigo-300',
    };
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterFeedback(null);
    setNewsletterPending(true);
    try {
      await subscribeNewsletterEmail(newsletterEmail);
      setNewsletterEmail('');
      setNewsletterFeedback({
        type: 'ok',
        text: 'Subscribed. You will receive Strange Creation launch & update alerts.',
      });
    } catch (err) {
      setNewsletterFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to subscribe right now.',
      });
    } finally {
      setNewsletterPending(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactFeedback(null);
    setContactPending(true);
    try {
      await submitContactMessage({
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage,
      });
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
      setContactFeedback({
        type: 'ok',
        text: 'Message received. Founder Soham Dnyaneshwar Lokhande can view it in the Studio Inbox.',
      });
    } catch (err) {
      setContactFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setContactPending(false);
    }
  };

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length));
      if (e.key === 'ArrowLeft')
        setLightboxIndex((i) => (i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  const installButtonLabel = isInstalled || isStandalone ? 'Open Installed App' : 'Install Studio PWA';

  return (
    <div className="min-h-screen w-full bg-[#05070E] text-slate-100 overflow-x-hidden selection:bg-sky-500/35 selection:text-white">
      {/* Update Available / Offline Notification Banner */}
      {updateAvailable && (
        <div className="sticky top-0 z-50 bg-sky-950/95 border-b border-sky-500/50 px-4 py-2 text-xs sm:text-sm backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sky-100">
              <RefreshCw className="w-4 h-4 text-sky-300 shrink-0" />
              <span>{updateStatusMessage}</span>
            </div>
            <button
              type="button"
              onClick={onApplyUpdate}
              className="px-3.5 py-1.5 rounded-lg bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              Update &amp; Reload
            </button>
          </div>
        </div>
      )}

      {!isOnline && (
        <div className="bg-amber-950/90 border-b border-amber-700/50 px-4 py-2 text-xs text-amber-200 text-center">
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5" />
            Offline mode active. Cached Strange Creation apps remain ready on this device.
          </span>
        </div>
      )}

      {/* 3-ZONE TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05070E]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Identity */}
          <a
            href="#top"
            className="flex items-center gap-2.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg whitespace-nowrap"
          >
            <img
              src={strangeCreationLogoImg}
              alt="STRANGE CREATION Logo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover ring-1 ring-sky-400/35"
            />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-sky-400 transition-colors whitespace-nowrap shrink-0">
              STRANGE CREATION
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300 whitespace-nowrap">
            <a href="#projects" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Projects
            </a>
            {announcements.length > 0 && (
              <a href="#announcements" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                Announcements
              </a>
            )}
            <a href="#trailer" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Trailer
            </a>
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              About
            </a>
            <a href="#updates" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Updates
            </a>
            <a href="#contact" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Contact
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('projects')}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-all whitespace-nowrap shrink-0 shadow-[0_6px_22px_rgba(56,189,248,0.28)]"
            >
              Explore Projects
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#080C18] px-5 py-4 space-y-2.5 text-sm">
            <a href="#projects" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
              Published Applications ({studioApps.length})
            </a>
            {announcements.length > 0 && (
              <a href="#announcements" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
                Announcements ({announcements.length})
              </a>
            )}
            <a href="#trailer" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
              Featured Showcase
            </a>
            <a href="#gallery" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
              Media Gallery
            </a>
            <a href="#about" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
              About Strange Creation
            </a>
            <a href="#updates" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
              Updates (v{GAME_VERSION})
            </a>
            <a href="#contact" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-slate-200 hover:text-sky-400">
              Contact &amp; Newsletter
            </a>
            <a href="#link-in-bio" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-sky-300 hover:text-sky-200 font-medium">
              Link in Bio
            </a>
            <div className="pt-2 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onCheckUpdates();
                }}
                className="flex items-center gap-2 py-1 text-sky-300 hover:text-sky-200 font-medium cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${checkingUpdate ? 'animate-spin' : ''}`} />
                <span>Check for Updates</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onOpenDownloaders();
                }}
                className="flex items-center gap-2 py-1 text-violet-300 hover:text-violet-200 font-medium cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>All Downloaders (Owner Access)</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION: STRANGE CREATION – DIGITAL UNIVERSE */}
      <section id="top" className="relative overflow-hidden bg-gradient-to-b from-[#05070E] via-[#080E1F] to-[#05070E]">
        {/* Architectural Backdrop + Electric Blue & Violet Ambient Lighting */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={strangeCreationHeroImg}
            alt="STRANGE CREATION Digital Universe Backdrop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070E] via-[#060B18]/86 to-[#05070E]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070E] via-transparent to-[#05070E]/70" />
          <div
            className="cosmic-aura-blue absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full blur-3xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(56,189,248,0) 70%)' }}
          />
          <div
            className="cosmic-aura-violet absolute top-10 right-0 w-[440px] h-[440px] rounded-full blur-3xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, rgba(139,92,246,0) 70%)' }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Brand Headline */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-sky-400">
                STRANGE CREATION – DIGITAL UNIVERSE · Founder: Soham Dnyaneshwar Lokhande
              </p>

              <div className="space-y-3">
                <div className="text-sm sm:text-base font-display font-bold tracking-[0.22em] uppercase bg-gradient-to-r from-sky-400 via-blue-300 to-violet-400 bg-clip-text text-transparent">
                  STRANGE CREATION
                </div>
                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.05] text-balance max-w-2xl"
                  style={{ fontSize: 'clamp(2.25rem, 4.8vw, 4rem)' }}
                >
                  &ldquo;Two Creations. One Vision. Infinite Possibilities.&rdquo;
                </h1>
              </div>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Explore our universe of games, applications, websites and digital innovations. Every officially published creation runs natively in your browser and installs securely as a Progressive Web App.
              </p>

              {/* 3 Hero Buttons per Master Prompt */}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-sm sm:text-base cursor-pointer transition-all hover:-translate-y-0.5 inline-flex items-center gap-2 whitespace-nowrap shadow-[0_10px_30px_rgba(56,189,248,0.28)]"
                >
                  <span>Explore Projects</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCatalogFilter('game');
                    scrollToSection('projects');
                  }}
                  className="px-5 py-3.5 rounded-xl border border-violet-400/35 bg-violet-500/10 hover:bg-violet-500/20 backdrop-blur-md text-violet-100 font-semibold text-sm sm:text-base cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Gamepad2 className="w-4 h-4 text-violet-300" />
                  <span>Discover Our Games</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="px-5 py-3.5 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] backdrop-blur-md text-slate-100 font-semibold text-sm sm:text-base cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>About Strange Creation</span>
                </button>
              </div>

              {/* Clean Unboxed Utility Links */}
              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                <button
                  type="button"
                  onClick={isInstalled || isStandalone ? onPlayGame : onInstallClick}
                  className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 font-medium cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{installButtonLabel}</span>
                </button>
                <span aria-hidden="true" className="text-white/20">·</span>
                <button
                  type="button"
                  onClick={onToggleLike}
                  className={`inline-flex items-center gap-1.5 font-medium cursor-pointer transition-colors ${
                    liked ? 'text-rose-300' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500 text-rose-500' : 'text-rose-400'}`} />
                  <span className="tabular-nums">
                    {liked ? 'Liked' : 'Like Studio'}
                    {siteStats.totalLikes > 0 ? ` (${siteStats.totalLikes})` : ''}
                  </span>
                </button>
                <span aria-hidden="true" className="text-white/20">·</span>
                <button
                  type="button"
                  onClick={onRateClick}
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-medium cursor-pointer transition-colors"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="tabular-nums">
                    {savedRating ? `Rated ${savedRating.stars}/5` : 'Rate Studio'}
                  </span>
                </button>
                <span aria-hidden="true" className="text-white/20">·</span>
                <button
                  type="button"
                  onClick={onOpenDownloaders}
                  className="inline-flex items-center gap-1.5 text-violet-300 hover:text-violet-200 font-medium cursor-pointer transition-colors"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>All Downloaders (Owner)</span>
                </button>
              </div>
            </div>

            {/* Right Showcase: Pure Metallic Studio Emblem */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center">
              <div className="w-60 sm:w-72 space-y-4 text-center lg:text-right">
                <div className="relative aspect-square w-full rounded-3xl p-[1.5px] bg-gradient-to-br from-sky-400/50 via-white/10 to-violet-500/50 shadow-[0_24px_90px_rgba(56,189,248,0.22)]">
                  <div className="w-full h-full rounded-[22px] overflow-hidden bg-[#060913]">
                    <img
                      src={strangeCreationLogoImg}
                      alt="Official STRANGE CREATION Emblem"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {canPromptInstall
                    ? 'Verified HTTPS Digital Universe · One-tap PWA installation available on your device.'
                    : 'Every Strange Creation release runs safely over HTTPS across mobile, tablet & desktop.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Architectural Strip */}
        <div className="relative z-10 border-y border-white/10 bg-[#080D1B]/85 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-white/10">
            <div className="py-5 sm:px-5 first:pl-0">
              <div className="text-xs text-slate-400">Published Applications</div>
              <div className="mt-1 text-xl font-display font-bold text-white tabular-nums">
                {studioApps.length} Official {studioApps.length === 1 ? 'Creation' : 'Creations'}
              </div>
            </div>
            <div className="py-5 px-5">
              <div className="text-xs text-slate-400">Founder</div>
              <div className="mt-1 text-base sm:text-lg font-display font-bold text-white truncate">
                Soham Dnyaneshwar Lokhande
              </div>
            </div>
            <div className="py-5 sm:px-5 lg:px-5">
              <div className="text-xs text-slate-400">Distribution</div>
              <div className="mt-1 text-xl font-display font-bold text-white">
                Browser &amp; Instant PWA
              </div>
            </div>
            <div className="py-5 px-5 last:pr-0">
              <div className="text-xs text-slate-400">Platform Build</div>
              <div className="mt-1 text-xl font-display font-bold text-sky-400 tabular-nums">
                v{GAME_VERSION} · {isOnline ? 'Online' : 'Offline Ready'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 01: PUBLISHED APPLICATIONS & SEARCH UNIVERSE */}
      <section id="projects" className="py-16 sm:py-24 border-b border-white/10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-sky-400">
                01. Published Applications
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-white text-balance">
                Officially Published Creations
              </h2>
              <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
                Launch any published project directly, inspect complete details, or install it to your home screen.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAddAppForm}
              className="self-start lg:self-auto px-4 py-2.5 rounded-xl border border-sky-400/35 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manage Projects (Admin)</span>
            </button>
          </div>

          {/* Search Our Universe + Non-Empty Dynamic Category Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Bar with Instant Suggestions Dropdown */}
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-sky-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search our universe..."
                aria-label="Search our universe"
                className="w-full rounded-xl border border-white/15 bg-[#0A1022]/85 backdrop-blur-xl pl-11 pr-10 py-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Instant Dropdown Results */}
              {searchFocused && trimmedSearch.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-xl border border-white/15 bg-[#080E1E]/95 backdrop-blur-xl shadow-2xl overflow-hidden divide-y divide-white/10">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-400">
                      No published creations matched &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    searchResults.map((match) => (
                      <button
                        key={match.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSelectedProject(match);
                          setSearchFocused(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-white/[0.06] flex items-center justify-between gap-3 cursor-pointer transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-display font-semibold text-white truncate">
                            {match.name}
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {formatCategoryLabel(match.category, match.categoryLabel)} · {formatStatusLabel(match.status)}
                          </div>
                        </div>
                        <span className="text-xs font-medium text-sky-400 shrink-0">View Details</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Dynamic Category Tabs (Only categories with >= 1 published project appear) */}
            {availableCategories.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0A1022]/85 border border-white/10 backdrop-blur-md">
                {availableCategories.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCatalogFilter(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      catalogFilter === tab.id
                        ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Published Applications Grid */}
          {filteredApps.length === 0 ? (
            <div className="rounded-2xl border border-white/12 bg-[#0A1022]/80 backdrop-blur-xl p-12 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No published projects match your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCatalogFilter('all');
                }}
                className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 md:grid-cols-2 ${
                filteredApps.length >= 3 ? 'lg:grid-cols-3' : ''
              } gap-7 items-stretch`}
            >
              {filteredApps.map((app) => {
                const isKalapur = app.appUrl === '#play-kalapur';
                const visual = resolveAppVisual(app);
                const categoryText = formatCategoryLabel(app.category, app.categoryLabel);
                const statusText = formatStatusLabel(app.status);

                return (
                  <article
                    key={app.id}
                    className="group rounded-2xl border border-white/12 bg-[#0A1022]/80 backdrop-blur-xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-sky-400/45 hover:-translate-y-0.5 shadow-[0_20px_60px_rgba(0,0,0,0.48)]"
                  >
                    <div>
                      <div className="aspect-video relative overflow-hidden bg-black border-b border-white/10">
                        <img
                          src={visual.src}
                          alt={visual.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1022]/90 via-transparent to-transparent" />
                      </div>

                      <div className="p-6 sm:p-7 space-y-3.5">
                        {/* Unboxed Single-Line Category · Status · Platform */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className={`font-semibold ${visual.accent}`}>{categoryText}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-emerald-400">{statusText}</span>
                          <span aria-hidden="true">·</span>
                          <span>{app.platformLabel}</span>
                        </div>

                        <div>
                          <h3 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-white">
                            {app.name}
                          </h3>
                          {app.tagline && (
                            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{app.tagline}</p>
                          )}
                        </div>

                        <p className="text-sm text-slate-300 leading-relaxed">
                          {app.description}
                        </p>

                        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                          <span>
                            Publisher: <strong className="text-slate-200 font-medium">{app.developer || 'STRANGE CREATION'}</strong>
                          </span>
                          <span>
                            Founder: <strong className="text-slate-200 font-medium">{app.founder || 'Soham Dnyaneshwar Lokhande'}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-2 space-y-2.5">
                      <div className="flex flex-wrap gap-2.5">
                        {isKalapur ? (
                          <button
                            type="button"
                            onClick={hasSave ? onContinueGame : onPlayGame}
                            className="flex-1 min-w-[160px] px-4 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs sm:text-sm font-bold tracking-wide cursor-pointer transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-[0_8px_24px_rgba(56,189,248,0.22)]"
                          >
                            <Play className="w-4 h-4 fill-white" />
                            <span>{hasSave ? 'CONTINUE / PLAY NOW' : 'VISIT / PLAY NOW'}</span>
                          </button>
                        ) : (
                          <a
                            href={app.appUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 min-w-[160px] px-4 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 hover:from-sky-400 hover:to-violet-500 text-white text-xs sm:text-sm font-bold tracking-wide transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-[0_8px_24px_rgba(99,102,241,0.25)]"
                          >
                            <span>OPEN APP</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleAppPwaAction(app)}
                          className="px-4 py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-slate-100 text-xs sm:text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <Download className="w-4 h-4 text-sky-400" />
                          <span>
                            {isKalapur && (isInstalled || isStandalone) ? 'Installed' : 'Install PWA'}
                          </span>
                        </button>
                      </div>

                      {!isKalapur && (
                        <div className="rounded-xl border border-white/10 bg-[#050814]/85 p-3 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-mono text-sky-400">
                            <span>4 Download Options</span>
                            <span className="text-slate-400">All Devices</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleAppPwaAction(app, 'android')}
                              className="px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-sky-500/15 hover:border-sky-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <Smartphone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                              <span>Android App</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAppPwaAction(app, 'ios')}
                              className="px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-violet-500/15 hover:border-violet-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <Smartphone className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                              <span>iPhone / iOS</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAppPwaAction(app, 'desktop')}
                              className="px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-sky-500/15 hover:border-sky-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <Monitor className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                              <span>Windows / PC</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAppPwaAction(app, 'launcher')}
                              className="px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-emerald-500/15 hover:border-emerald-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <FileDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>Launcher (.html)</span>
                            </button>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedProject(app)}
                        className="w-full py-2 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.07] text-xs font-medium text-slate-300 hover:text-white cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <Layers className="w-3.5 h-3.5 text-sky-400" />
                        <span>View Project Details &amp; Features</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CONDITIONAL LIVE ANNOUNCEMENTS (Hidden automatically when empty) */}
      {announcements.length > 0 && (
        <section id="announcements" className="py-14 sm:py-16 border-b border-white/10 bg-[#070B17]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-sky-400 uppercase tracking-wider">Studio Feed</p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1 flex items-center gap-2.5">
                  <Megaphone className="w-6 h-6 text-violet-400" />
                  <span>Official Announcements</span>
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {announcements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/12 bg-[#0A1022]/85 backdrop-blur-xl p-6 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-sky-400 font-semibold">{item.badge || 'Announcement'}</span>
                      {item.dateLabel && <span className="text-slate-400">{item.dateLabel}</span>}
                    </div>
                    <h3 className="text-lg font-display font-bold text-white">{item.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{item.body}</p>
                  </div>
                  {item.linkUrl && (
                    <div className="pt-2">
                      <a
                        href={item.linkUrl}
                        target={item.linkUrl.startsWith('#') ? undefined : '_blank'}
                        rel={item.linkUrl.startsWith('#') ? undefined : 'noreferrer'}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
                      >
                        <span>Open Announcement Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 02: FEATURED STUDIO TRAILER */}
      <section id="trailer" className="py-16 sm:py-24 border-b border-white/10 bg-[#070B16]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-sky-400">02. Featured Showcase</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                {showcaseConfig.trailerTitle}
              </h2>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              {showcaseConfig.trailerCaption}
            </p>
          </div>

          <TrailerPlayer
            onPlayGame={onPlayGame}
            showcase={showcaseConfig}
            onScrollToBio={() => scrollToSection('link-in-bio')}
            onCustomizeTrailer={onOpenTrailerBioEditor}
          />
        </div>
      </section>

      <AdSenseBanner
        adsEnabled={monetizationConfig.adsEnabled}
        publisherId={monetizationConfig.publisherId}
        slotId={monetizationConfig.landingBannerSlot}
        isOnline={isOnline}
      />

      {/* SECTION 03: VISUAL PREVIEWS */}
      <section id="gallery" className="py-16 sm:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-sky-400">03. Visual Previews</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                Featured Artwork &amp; Scenes
              </h2>
            </div>
            <p className="text-sm text-slate-400">Select any frame to expand.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`group text-left rounded-2xl border border-white/12 bg-[#0A1022]/80 backdrop-blur-xl overflow-hidden hover:border-sky-400/50 transition-colors cursor-pointer ${
                  idx === 0 ? 'md:col-span-2' : ''
                }`}
              >
                <div className="aspect-video overflow-hidden bg-black">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-5 border-t border-white/10">
                  <div className="text-xs font-medium text-sky-400">{item.category}</div>
                  <h3 className="mt-1 text-base sm:text-lg font-display font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: ABOUT STRANGE CREATION */}
      <section id="about" className="py-16 sm:py-24 border-b border-white/10 bg-[#070B16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-mono text-sky-400">04. About Us</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white leading-tight text-balance">
                About STRANGE CREATION
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                <strong className="text-white font-semibold">STRANGE CREATION</strong> is an independent digital creation brand focused on building innovative games, applications and websites.
              </p>
              <div className="rounded-xl border border-sky-400/25 bg-sky-500/[0.06] px-4 py-3 space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                  Our Vision
                </div>
                <p className="text-base font-display font-bold text-white">
                  &ldquo;Turning imagination into digital reality.&rdquo;
                </p>
                <p className="text-xs text-slate-400">
                  Founder: <span className="text-slate-200 font-medium">Soham Dnyaneshwar Lokhande</span> (MR STRANGE 1229)
                </p>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={STRANGE_11_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 hover:from-sky-400 hover:to-violet-500 text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Bot className="w-4 h-4" />
                  <span>Open STRANGE 11 AI</span>
                </a>
                <button
                  type="button"
                  onClick={onPlayGame}
                  className="px-5 py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Gamepad2 className="w-4 h-4 text-sky-400" />
                  <span>Play The Curse of Kalapur</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-white/10 border-y border-white/10">
              <div className="py-6 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                <span className="text-xs font-mono text-sky-400 shrink-0 w-28">01. Horror Game</span>
                <div className="space-y-1">
                  <h3 className="text-lg font-display font-semibold text-white">THE CURSE OF KALAPUR</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Interactive 3D browser survival horror experience inside Kalapur Haveli with selectable antagonists, four escape routes, and full mobile + desktop controls.
                  </p>
                </div>
              </div>

              <div className="py-6 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                <span className="text-xs font-mono text-violet-400 shrink-0 w-28">02. AI App</span>
                <div className="space-y-1">
                  <h3 className="text-lg font-display font-semibold text-white">STRANGE 11 AI</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Fast personal Artificial Intelligence application engineered for everyday assistance, clean productivity workflows, and seamless browser access.
                  </p>
                </div>
              </div>

              <div className="py-6 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                <span className="text-xs font-mono text-emerald-400 shrink-0 w-28">03. Web PWA</span>
                <div className="space-y-1">
                  <h3 className="text-lg font-display font-semibold text-white">Instant HTTPS Installation</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Every Strange Creation publication runs securely over HTTPS and installs directly on Android, iOS, Windows, and macOS as a Progressive Web App.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AdSenseBanner
        adsEnabled={monetizationConfig.adsEnabled}
        publisherId={monetizationConfig.publisherId}
        slotId={monetizationConfig.landingMidSlot}
        isOnline={isOnline}
      />

      {/* SECTION 05: RELEASES & CHECK UPDATES */}
      <section id="updates" className="py-16 sm:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#0A1022]/80 backdrop-blur-xl p-6 sm:p-7 space-y-5">
              <div>
                <p className="text-xs font-mono text-sky-400">05. Releases &amp; Sync</p>
                <h2 className="mt-1.5 text-2xl font-display font-bold text-white tabular-nums">
                  Universe Release v{GAME_VERSION}
                </h2>
                <p className="mt-1 text-xs font-mono text-slate-400">
                  Published {GAME_RELEASE_DATE}
                </p>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm border-y border-white/10 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Network Status</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-slate-200">
                    {isOnline ? (
                      <>
                        <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                        Online
                      </>
                    ) : (
                      <>
                        <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                        Offline Mode
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Offline PWA Cache</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-slate-200">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${swReady ? 'text-emerald-400' : 'text-slate-500'}`} />
                    {swReady ? 'Active & Validated' : 'Browser Preview'}
                  </span>
                </div>
                <div className="pt-1 text-xs text-slate-300 leading-relaxed">
                  {updateStatusMessage}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onCheckUpdates}
                  disabled={checkingUpdate}
                  className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-slate-100 text-xs font-semibold cursor-pointer disabled:opacity-60 inline-flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
                  <span>{checkingUpdate ? 'Checking...' : 'Check for Updates'}</span>
                </button>

                {updateAvailable && (
                  <button
                    type="button"
                    onClick={onApplyUpdate}
                    className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Apply Update &amp; Reload</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {RELEASE_CHANGELOG.map((rel) => (
                <article
                  key={rel.version}
                  className="rounded-2xl border border-white/12 bg-[#0A1022]/80 backdrop-blur-xl p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-display font-bold text-white tabular-nums">
                      v{rel.version} — {rel.title}
                    </h3>
                    <span className="text-xs font-mono text-slate-400">{rel.date}</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300 list-disc list-inside leading-relaxed">
                    {rel.changes.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06: CONTACT, NEWSLETTER, PRIVACY & TERMS */}
      <section id="contact" className="py-16 sm:py-24 border-b border-white/10 bg-[#070B16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <p className="text-xs font-mono text-sky-400">06. Connect &amp; Trust</p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-white">
              Contact STRANGE CREATION &amp; Launch Alerts
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Real Firestore-Backed Contact Form */}
            <form
              onSubmit={(e) => void handleContactSubmit(e)}
              className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#0A1022]/85 backdrop-blur-xl p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                  <Mail className="w-5 h-5 text-sky-400" />
                  <span>Send a Message</span>
                </h3>
                <span className="text-xs font-mono text-slate-400">Direct to Studio Inbox</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={80}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={120}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={120}
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="Collaboration, feedback, or support inquiry"
                  className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  maxLength={1000}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Write your message for STRANGE CREATION..."
                  className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              {contactFeedback && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    contactFeedback.type === 'ok'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {contactFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={contactPending}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-2 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>{contactPending ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>

            {/* Right Column: Newsletter + Security & Policies */}
            <div className="lg:col-span-5 space-y-6">
              {/* Newsletter Box */}
              <form
                onSubmit={(e) => void handleNewsletterSubmit(e)}
                className="rounded-2xl border border-white/12 bg-[#0A1022]/85 backdrop-blur-xl p-6 space-y-3.5"
              >
                <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span>Release Newsletter</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Subscribe with your email to be notified when new STRANGE CREATION games, AI apps, or major updates launch.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Newsletter email address"
                    className="flex-1 rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    disabled={newsletterPending}
                    className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {newsletterPending ? 'Saving...' : 'Subscribe'}
                  </button>
                </div>
                {newsletterFeedback && (
                  <p
                    className={`text-xs ${
                      newsletterFeedback.type === 'ok' ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {newsletterFeedback.text}
                  </p>
                )}
              </form>

              {/* Privacy & Policies Card */}
              <div className="rounded-2xl border border-white/12 bg-[#0A1022]/85 backdrop-blur-xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-display font-bold text-white">Zero Hidden Permissions</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      All Strange Creation software runs sandboxed over HTTPS with Progressive Web App standards — zero unauthorized APKs or hidden access.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-display font-bold text-white">Privacy, Terms &amp; Support</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      Review our privacy policy, official terms, or open an issue directly on GitHub.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setShowPrivacyModal(true)}
                    className="text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Privacy Summary</span>
                  </button>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <a
                    href={`${BASE_URL}privacy-policy.html`}
                    className="text-slate-300 hover:text-white underline underline-offset-4"
                  >
                    Full Privacy Policy
                  </a>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Terms &amp; Conditions</span>
                  </button>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <a
                    href="https://github.com/sl9156530176s7-pixel/STRANGE-CREATION-installer/issues"
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-300 hover:text-white inline-flex items-center gap-1"
                  >
                    <span>GitHub Support</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07: END-OF-PAGE CUSTOMIZABLE LINK IN BIO */}
      <section id="link-in-bio" className="py-16 sm:py-24 border-b border-white/10">
        <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-3">
            <p className="text-xs font-mono text-sky-400">07. Official Creator Hub</p>
            <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden ring-1 ring-white/20 shadow-[0_12px_40px_rgba(56,189,248,0.22)] bg-black">
              <img
                src={strangeCreationLogoImg}
                alt="STRANGE CREATION Official Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                {showcaseConfig.bioHeading}
              </h2>
              <p className="text-xs font-mono text-sky-400 mt-1">
                {showcaseConfig.bioHandle}
              </p>
            </div>
            {showcaseConfig.bioTagline && (
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                {showcaseConfig.bioTagline}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleCopyBioLink()}
                className="px-3.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedBioLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Bio URL Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy Link in Bio</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenTrailerBioEditor}
                className="px-3.5 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Customize Links</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {showcaseConfig.bioLinks.map((item) => {
              const isHashAction = item.url.trim().startsWith('#');
              if (isHashAction) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleBioLinkClick(item)}
                    className="w-full text-left rounded-2xl border border-white/12 bg-[#0A1022]/85 hover:bg-[#111932] hover:border-sky-400/50 px-4 py-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                        {renderBioIcon(item.icon)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-display font-semibold text-white group-hover:text-sky-300 transition-colors truncate">
                          {item.label}
                        </div>
                        {item.subtitle && (
                          <div className="text-xs text-slate-400 truncate">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0" />
                  </button>
                );
              }

              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full rounded-2xl border border-white/12 bg-[#0A1022]/85 hover:bg-[#111932] hover:border-sky-400/50 px-4 py-3.5 flex items-center justify-between gap-3 transition-all group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                      {renderBioIcon(item.icon)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-display font-semibold text-white group-hover:text-sky-300 transition-colors truncate">
                        {item.label}
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-slate-400 truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-sky-400 shrink-0" />
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* OFFICIAL FOOTER */}
      <footer className="bg-[#04060C] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-slate-400">
          <div className="space-y-1">
            <div className="font-display font-bold text-sm text-white">
              &copy; 2026 STRANGE CREATION
            </div>
            <div className="text-slate-300">
              Founded by Soham Dnyaneshwar Lokhande.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#projects" className="hover:text-white transition-colors">Projects</a>
            <a href="#about" className="hover:text-white transition-colors">About</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
            <a href="#updates" className="hover:text-white transition-colors">Updates</a>
            <a href={`${BASE_URL}privacy-policy.html`} className="hover:text-white transition-colors">Privacy</a>
            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="hover:text-white cursor-pointer"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={onToggleLike}
              className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                liked ? 'text-rose-400 hover:text-rose-300' : 'text-slate-300 hover:text-rose-300'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500 text-rose-500' : 'text-rose-400'}`} />
              <span className="tabular-nums">{liked ? `Liked (${siteStats.totalLikes})` : `Like (${siteStats.totalLikes})`}</span>
            </button>
            <button
              type="button"
              onClick={onRateClick}
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="tabular-nums">{savedRating ? `Rate (${savedRating.stars}/5)` : 'Rate'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenDownloaders}
              className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 font-medium cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>All Downloaders (soham@1229)</span>
            </button>
            <button
              type="button"
              onClick={onOpenOwnerDashboard}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-violet-400" />
              <span>Admin</span>
            </button>
            <a
              href="https://www.youtube.com/@MRSTRANGE1229"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300"
            >
              <Youtube className="w-4 h-4" />
              <span>MR STRANGE 1229</span>
            </a>
          </div>
        </div>
      </footer>

      {/* PROJECT DETAILS MODAL */}
      <ProjectDetailsModal
        project={selectedProject}
        coverSrc={selectedProject ? resolveAppVisual(selectedProject).src : ''}
        screenshots={
          selectedProject?.appUrl === '#play-kalapur'
            ? GALLERY_ITEMS.map((g) => g.src)
            : []
        }
        onClose={() => setSelectedProject(null)}
        onPlayKalapur={onPlayGame}
        hasSave={hasSave}
        onContinueKalapur={onContinueGame}
        onInstallPwa={handleAppPwaAction}
      />

      {/* TERMS & CONDITIONS MODAL */}
      <TermsModal open={showTermsModal} onClose={() => setShowTermsModal(false)} />

      {/* LIGHTBOX VIEWER FOR SCREENSHOTS */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 cursor-pointer border border-white/15"
            aria-label="Close gallery preview"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
            className="hidden sm:flex p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 cursor-pointer mr-4"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="max-w-5xl w-full space-y-3">
            <div className="aspect-video rounded-xl overflow-hidden border border-white/15 bg-black shadow-2xl">
              <img
                src={GALLERY_ITEMS[lightboxIndex].src}
                alt={GALLERY_ITEMS[lightboxIndex].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <div className="text-[11px] font-mono text-sky-400">
                  {GALLERY_ITEMS[lightboxIndex].category} ({lightboxIndex + 1}/{GALLERY_ITEMS.length})
                </div>
                <div className="text-base sm:text-lg font-display font-bold text-white">
                  {GALLERY_ITEMS[lightboxIndex].title}
                </div>
                <p className="text-xs sm:text-sm text-slate-400">{GALLERY_ITEMS[lightboxIndex].caption}</p>
              </div>
              <div className="flex sm:hidden gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
                  className="px-3 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
                  className="px-3 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
            className="hidden sm:flex p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 cursor-pointer ml-4"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* FULL PRIVACY POLICY MODAL */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-policy-heading"
        >
          <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#090D18] p-6 sm:p-8 text-slate-200 max-h-[88vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-mono text-sky-400">Transparency &amp; Security</p>
                <h2 id="privacy-policy-heading" className="text-xl font-display font-bold text-white mt-1">
                  Privacy Policy — STRANGE CREATION
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close privacy policy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <p>
                <strong className="text-white">1. Data Collection:</strong> Strange Creation does not sell or track your private device identity, microphone audio, camera feed, or GPS coordinates. Contact messages and newsletter emails are stored strictly when voluntarily submitted by you.
              </p>
              <p>
                <strong className="text-white">2. Local Storage, Offline Caching &amp; Optional Advertising:</strong> App settings, saved game checkpoints, preferences, and cached PWA assets stay locally inside your browser&apos;s sandboxed storage. Optional Google AdSense banners only run on the public homepage when activated.
              </p>
              <p>
                <strong className="text-white">3. Security &amp; Updates:</strong> All Strange Creation apps are served over HTTPS and updated safely via standard Service Worker manifests — we never prompt visitors to download third-party APKs.
              </p>
              <p>
                <strong className="text-white">4. Contact Studio:</strong> For support, privacy questions, or deletion requests, contact founder Soham Dnyaneshwar Lokhande via the Contact section or at <code className="text-slate-200">github.com/sl9156530176s7-pixel/STRANGE-CREATION-installer/issues</code>.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 text-right">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
