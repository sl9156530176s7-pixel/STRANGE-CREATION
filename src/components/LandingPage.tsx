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
  Smartphone,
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
  Wrench,
  Layers,
} from 'lucide-react';
import { TrailerPlayer } from './TrailerPlayer';
import { SavedPlayerRating } from './RateUsModal';
import { AdSenseBanner } from './AdSenseBanner';
import { PWAInstallTargetApp } from './PWAInstallModal';
import { MonetizationConfig } from '../services/monetizationService';
import { BioLinkIcon, BioLinkItem, ShowcaseConfig } from '../services/showcaseService';
import {
  StudioAppCategory,
  StudioAppItem,
  formatCategoryLabel,
} from '../services/studioCatalogService';
import { SiteStatsRecord } from '../services/analyticsService';
import { GAME_VERSION, GAME_RELEASE_DATE, RELEASE_CHANGELOG } from '../game/version';
import strangeCreationLogoImg from '../assets/images/strange_creation_logo_1797007513575.jpg';
import strangeCreationHeroImg from '../assets/images/strange_creation_hero_banner_1797007514140.jpg';
import kalapurCoverImg from '../assets/images/kalapur_official_logo_1793628694332.jpg';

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
    category: 'Official Game Art',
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

type CatalogFilter = 'all' | 'game' | 'ai' | 'tools';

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
  onOpenTrailerBioEditor: () => void;
  onOpenAddAppForm: () => void;
  monetizationConfig: MonetizationConfig;
  showcaseConfig: ShowcaseConfig;
  studioApps: StudioAppItem[];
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
  onOpenTrailerBioEditor,
  onOpenAddAppForm,
  monetizationConfig,
  showcaseConfig,
  studioApps,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [copiedBioLink, setCopiedBioLink] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredApps = useMemo(() => {
    if (catalogFilter === 'all') return studioApps;
    if (catalogFilter === 'game') return studioApps.filter((a) => a.category === 'game');
    if (catalogFilter === 'ai') return studioApps.filter((a) => a.category === 'ai');
    return studioApps.filter(
      (a) => a.category === 'web' || a.category === 'utility' || a.category === 'creative'
    );
  }, [studioApps, catalogFilter]);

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
        return <Globe className="w-5 h-5 text-pink-400 shrink-0" />;
      case 'game':
        return <Gamepad2 className="w-5 h-5 text-sky-400 shrink-0" />;
      case 'trailer':
        return <Film className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'download':
        return <Download className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'github':
        return <ExternalLink className="w-5 h-5 text-stone-300 shrink-0" />;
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

  const handleAppPwaAction = (app: StudioAppItem) => {
    const dlUrl = app.pwaDownloadUrl.trim();
    if (dlUrl === '#install-kalapur' || app.appUrl === '#play-kalapur') {
      onInstallClick();
      return;
    }
    onInstallAppTarget({
      name: app.name,
      url: dlUrl || app.appUrl,
      isExternal: true,
    });
  };

  const renderCategoryVisualHeader = (app: StudioAppItem) => {
    if (app.appUrl === '#play-kalapur') {
      return (
        <div className="aspect-video relative bg-black overflow-hidden border-b border-stone-800/80">
          <img
            src={kalapurCoverImg}
            alt="The Curse of Kalapur Cover Art"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      );
    }

    const paletteByCategory: Record<
      StudioAppCategory,
      { gradient: string; stroke: string; labelColor: string; label: string }
    > = {
      ai: {
        gradient: 'from-[#071522] via-[#060912] to-[#0b1f33]',
        stroke: '#22d3ee',
        labelColor: 'text-cyan-400',
        label: 'Strange Creation AI',
      },
      game: {
        gradient: 'from-[#1b0a10] via-[#080910] to-[#1f0d14]',
        stroke: '#f87171',
        labelColor: 'text-red-400',
        label: 'Strange Creation Games',
      },
      utility: {
        gradient: 'from-[#091916] via-[#060910] to-[#0b231d]',
        stroke: '#34d399',
        labelColor: 'text-emerald-400',
        label: 'Strange Creation Tools',
      },
      creative: {
        gradient: 'from-[#161026] via-[#060910] to-[#1e1435]',
        stroke: '#a78bfa',
        labelColor: 'text-violet-400',
        label: 'Strange Creation Media',
      },
      web: {
        gradient: 'from-[#091221] via-[#060910] to-[#0f1d35]',
        stroke: '#38bdf8',
        labelColor: 'text-sky-400',
        label: 'Strange Creation Web',
      },
    };

    const style = paletteByCategory[app.category] || paletteByCategory.web;

    return (
      <div
        className={`aspect-video relative bg-gradient-to-br ${style.gradient} border-b border-stone-800/80 flex items-center justify-center px-6 overflow-hidden`}
      >
        <svg
          viewBox="0 0 320 180"
          className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="90" r="52" fill="none" stroke={style.stroke} strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="160" cy="90" r="76" fill="none" stroke={style.stroke} strokeWidth="0.75" opacity="0.45" />
          <line x1="40" y1="90" x2="280" y2="90" stroke={style.stroke} strokeWidth="0.5" opacity="0.25" />
        </svg>
        <div className="relative z-10 text-center space-y-1.5 max-w-xs">
          <div className={`text-[11px] font-mono uppercase tracking-[0.22em] ${style.labelColor}`}>
            {style.label}
          </div>
          <div className="text-2xl font-serif font-black tracking-wide text-white truncate">
            {app.name}
          </div>
        </div>
      </div>
    );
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

  const installButtonLabel = isInstalled || isStandalone ? 'Launch Installed Hub' : 'Install Studio App (PWA)';

  return (
    <div className="min-h-screen w-full bg-[#060810] text-stone-100 overflow-x-hidden selection:bg-sky-500/40 selection:text-white">
      {/* Update Available / Offline Notification Banner */}
      {updateAvailable && (
        <div className="sticky top-0 z-50 bg-sky-950/95 border-b border-sky-500/60 px-4 py-2.5 text-xs sm:text-sm backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sky-100">
              <RefreshCw className="w-4 h-4 text-sky-300 shrink-0" />
              <span>{updateStatusMessage}</span>
            </div>
            <button
              type="button"
              onClick={onApplyUpdate}
              className="px-3.5 py-1.5 rounded-md bg-white text-black hover:bg-stone-200 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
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
            Offline mode active. Cached Strange Creation apps and offline features remain ready on this device.
          </span>
        </div>
      )}

      {/* 3-Zone Single-Row Sticky Studio Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-[#060810]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Strange Creation Brand Logo & Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-3 shrink-0 group focus:outline-none whitespace-nowrap"
          >
            <img
              src={strangeCreationLogoImg}
              alt="Strange Creation Studio Logo"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg border border-stone-700/80 object-cover"
            />
            <span className="font-serif font-black text-base sm:text-lg tracking-wider text-stone-100 group-hover:text-sky-400 transition-colors whitespace-nowrap">
              STRANGE CREATION
            </span>
          </a>

          {/* Zone 2: Concise Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-300 whitespace-nowrap">
            <a href="#games" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Apps Catalog
            </a>
            <a href="#trailer" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Trailer
            </a>
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              About Studio
            </a>
            <a href="#updates" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Updates
            </a>
            <a href="#link-in-bio" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Link in Bio
            </a>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('games')}
              className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs sm:text-sm font-bold uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1.5 shrink-0"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Browse Apps</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg border border-stone-800 text-stone-300 hover:text-white hover:bg-stone-900 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-stone-800 bg-[#080a12] px-5 py-4 space-y-3 text-sm">
            <a href="#games" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-stone-200 hover:text-sky-400">
              Studio Catalog ({studioApps.length} Apps &amp; Games)
            </a>
            <a href="#trailer" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-stone-200 hover:text-sky-400">
              Featured Trailer &amp; Showcase
            </a>
            <a href="#gallery" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-stone-200 hover:text-sky-400">
              Media Gallery
            </a>
            <a href="#about" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-stone-200 hover:text-sky-400">
              About Strange Creation
            </a>
            <a href="#updates" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-stone-200 hover:text-sky-400">
              Updates &amp; Release v{GAME_VERSION}
            </a>
            <a href="#link-in-bio" onClick={() => setMobileNavOpen(false)} className="block py-1.5 text-sky-300 hover:text-sky-200 font-semibold">
              Link in Bio — Official Links
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onOpenAddAppForm();
              }}
              className="flex items-center gap-2 py-1.5 text-emerald-300 hover:text-emerald-200 font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add App / PWA Link (Owner)</span>
            </button>
          </div>
        )}
      </header>

      {/* STUDIO HERO SECTION */}
      <section id="top" className="relative overflow-hidden border-b border-stone-900">
        {/* Sleek Obsidian Studio Backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={strangeCreationHeroImg}
            alt="Strange Creation Studio Environment"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060810] via-[#060810]/88 to-[#060810]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060810] via-transparent to-[#060810]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Studio Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-mono uppercase tracking-[0.22em] text-sky-400 font-semibold">
                Independent Software, AI &amp; Game Studio · Founded by Soham Dnyaneshwar Lokhande
              </p>

              <h1
                className="font-serif font-black tracking-wide text-white leading-[1.06] max-w-2xl"
                style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.1rem)' }}
              >
                STRANGE CREATION
              </h1>

              <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-2xl">
                Official home for all <strong className="text-white">Strange Creation</strong> software — from next-generation personal AI assistants like <strong className="text-white">STRANGE 11</strong> to 3D browser games like <strong className="text-white">The Curse of Kalapur</strong> and instant installable web apps.
              </p>

              {/* Clean Unboxed Studio Metadata Strip */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono text-stone-400">
                <span>{studioApps.length} Live Projects</span>
                <span aria-hidden="true" className="text-stone-700">·</span>
                <span>Games, AI &amp; Web Apps</span>
                <span aria-hidden="true" className="text-stone-700">·</span>
                <span>{isOnline ? 'HTTPS Live' : 'Offline Cached'}</span>
                <span aria-hidden="true" className="text-stone-700">·</span>
                <span>Zero APK Required</span>
                {siteStats.totalLikes > 0 && (
                  <>
                    <span aria-hidden="true" className="text-stone-700">·</span>
                    <span className="text-sky-300 tabular-nums">
                      {siteStats.totalLikes} Community Likes
                    </span>
                  </>
                )}
              </div>

              {/* Studio Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('games')}
                  className="px-7 py-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-sm sm:text-base tracking-wider uppercase cursor-pointer transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5 whitespace-nowrap"
                >
                  <Layers className="w-5 h-5" />
                  <span>Explore All Apps ({studioApps.length})</span>
                </button>

                <button
                  type="button"
                  onClick={isInstalled || isStandalone ? onPlayGame : onInstallClick}
                  className="px-6 py-4 rounded-xl border border-stone-700 bg-stone-950/85 hover:bg-stone-900 hover:border-stone-500 text-stone-100 font-bold text-sm sm:text-base tracking-wider uppercase cursor-pointer transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                >
                  <Download className="w-4 h-4 text-sky-400" />
                  <span>{installButtonLabel}</span>
                </button>
              </div>

              <p className="text-xs text-stone-400 leading-relaxed flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-sky-400 shrink-0" />
                <span>
                  {canPromptInstall
                    ? 'Instant PWA install ready — add Strange Creation apps cleanly to Android, iOS, or Desktop.'
                    : 'Every Strange Creation release runs directly over HTTPS and installs cleanly as a Progressive Web App.'}
                </span>
              </p>
            </div>

            {/* Right Studio Emblem & Brand Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-stone-800 bg-[#080b14]/95 overflow-hidden shadow-2xl">
                <div className="p-6 sm:p-7 flex flex-col items-center text-center space-y-4 border-b border-stone-800/80 bg-gradient-to-b from-[#0b101d] to-[#080b14]">
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border border-stone-700/80 shadow-[0_0_40px_rgba(56,189,248,0.18)] bg-black">
                    <img
                      src={strangeCreationLogoImg}
                      alt="Official Strange Creation Emblem"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-sky-400">
                      Official Studio Brand Mark
                    </div>
                    <h2 className="text-xl font-serif font-bold text-white">
                      Strange Creation Hub
                    </h2>
                    <p className="text-xs text-stone-400 max-w-xs mx-auto leading-relaxed">
                      One unified portal for AI assistants, 3D games, web apps, trailers, and direct PWA downloads.
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={onOpenAddAppForm}
                      className="text-sky-400 hover:text-sky-300 font-semibold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add App / PWA Link</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onToggleLike}
                        className={`px-3 py-1.5 rounded-lg border font-medium whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          liked
                            ? 'bg-rose-950/70 border-rose-500/70 text-rose-200 hover:bg-rose-900/70'
                            : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-200'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            liked ? 'fill-rose-500 text-rose-500' : 'text-rose-400'
                          }`}
                        />
                        <span>
                          {liked ? 'Liked' : 'Like'}
                          {siteStats.totalLikes > 0 ? ` (${siteStats.totalLikes})` : ''}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={onRateClick}
                        className="px-3 py-1.5 rounded-lg bg-amber-950/50 hover:bg-amber-900/60 border border-amber-600/50 text-amber-200 font-medium whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{savedRating ? `${savedRating.stars}/5 ★` : 'Rate Studio'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 01: MULTI-TYPE STRANGE CREATION APP & GAME CATALOG */}
      <section id="games" className="py-16 sm:py-20 border-b border-stone-900 bg-[#080a12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">
                01. Official Studio Catalog
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-serif font-bold text-white">
                Apps, AI &amp; Games by Strange Creation
              </h2>
              <p className="mt-2 text-sm text-stone-400 max-w-2xl">
                Browse every Strange Creation project — open directly in your browser or install each release as a Progressive Web App.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Interactive Category Filter Controls */}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-950 border border-stone-800">
                {(
                  [
                    { id: 'all', label: `All (${studioApps.length})` },
                    { id: 'ai', label: 'AI Apps' },
                    { id: 'game', label: 'Games' },
                    { id: 'tools', label: 'Web & Tools' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCatalogFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      catalogFilter === tab.id
                        ? 'bg-sky-500 text-slate-950 font-bold'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenAddAppForm}
                className="px-4 py-2 rounded-lg border border-sky-700/60 bg-sky-950/35 hover:bg-sky-900/50 text-sky-200 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add App &amp; PWA Link</span>
              </button>
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-10 text-center space-y-3">
              <p className="text-sm text-stone-300">
                No apps in this category yet.
              </p>
              <button
                type="button"
                onClick={() => setCatalogFilter('all')}
                className="px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold cursor-pointer"
              >
                Show All Apps
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredApps.map((app) => {
                const isKalapur = app.appUrl === '#play-kalapur';
                return (
                  <article
                    key={app.id}
                    className="rounded-xl border border-stone-800 bg-stone-950/90 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {renderCategoryVisualHeader(app)}

                      <div className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-400">
                          <span className={app.category === 'game' ? 'text-red-400 font-semibold' : 'text-sky-400 font-semibold'}>
                            {formatCategoryLabel(app.category)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{app.platformLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>PWA Ready</span>
                        </div>

                        <div>
                          <h3 className="text-xl font-serif font-bold text-white">
                            {app.name}
                          </h3>
                          {app.tagline && (
                            <p className="text-xs text-stone-400 mt-0.5">{app.tagline}</p>
                          )}
                        </div>

                        <p className="text-sm text-stone-300 leading-relaxed">
                          {app.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex flex-wrap gap-2.5">
                      {isKalapur ? (
                        <button
                          type="button"
                          onClick={hasSave ? onContinueGame : onPlayGame}
                          className="flex-1 min-w-[125px] px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>{hasSave ? 'Continue Game' : 'Play in 3D'}</span>
                        </button>
                      ) : (
                        <a
                          href={app.appUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 min-w-[125px] px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <span>Open App</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleAppPwaAction(app)}
                        className="flex-1 min-w-[130px] px-4 py-2.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5 text-sky-400" />
                        <span>
                          {isKalapur && (isInstalled || isStandalone) ? 'Installed' : 'Install PWA'}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 02: FEATURED STUDIO TRAILER */}
      <section id="trailer" className="py-16 sm:py-20 border-b border-stone-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">02. Featured Studio Showcase</p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-serif font-bold text-white">
                {showcaseConfig.trailerTitle}
              </h2>
            </div>
            <p className="text-sm text-stone-400 max-w-md">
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

      {/* SECTION 03: MEDIA GALLERY */}
      <section id="gallery" className="py-16 sm:py-20 border-b border-stone-900 bg-[#080a12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">03. Studio Media Gallery</p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-serif font-bold text-white">
                Featured Artwork &amp; Previews
              </h2>
            </div>
            <p className="text-sm text-stone-400">
              Select any image to view full screen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`group text-left rounded-xl border border-stone-800/90 bg-stone-950/80 overflow-hidden hover:border-sky-600/70 transition-colors cursor-pointer ${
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
                <div className="p-4 sm:p-5 border-t border-stone-800/70">
                  <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-sky-400">
                    {item.category}
                  </div>
                  <h3 className="mt-1 text-base sm:text-lg font-serif font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-stone-400 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: ABOUT STRANGE CREATION (MULTI-DOMAIN STUDIO) */}
      <section id="about" className="py-16 sm:py-20 border-b border-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">04. About Studio</p>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white leading-snug">
                What Strange Creation Builds
              </h2>
              <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                Founded by independent developer <strong className="text-white">Soham Dnyaneshwar Lokhande</strong> (creator of <strong className="text-white">MR STRANGE 1229</strong>), <strong className="text-white">Strange Creation</strong> develops modern web software across multiple categories — AI assistants, 3D browser games, and everyday web utilities.
              </p>
              <p className="text-sm text-stone-400 leading-relaxed">
                Every release is engineered to open fast in standard browsers and install cleanly as a lightweight Progressive Web App without risky downloads.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={STRANGE_11_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2"
                >
                  <Bot className="w-4 h-4" />
                  <span>Try STRANGE 11 AI</span>
                </a>
                <button
                  type="button"
                  onClick={onPlayGame}
                  className="px-5 py-3 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center gap-2"
                >
                  <Gamepad2 className="w-4 h-4 text-red-400" />
                  <span>Play Kalapur 3D</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
              <div className="rounded-xl border border-stone-800/90 bg-stone-950/70 p-6 space-y-2.5">
                <Bot className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-serif font-bold text-white">Personal AI Systems</h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Intelligent, fast browser companions such as <strong className="text-stone-200">STRANGE 11</strong> built for productivity, assistance, and instant everyday workflows.
                </p>
              </div>

              <div className="rounded-xl border border-stone-800/90 bg-stone-950/70 p-6 space-y-2.5">
                <Gamepad2 className="w-5 h-5 text-red-400" />
                <h3 className="text-lg font-serif font-bold text-white">3D Browser Games</h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Full 90 FPS 3D titles like <strong className="text-stone-200">The Curse of Kalapur</strong> with multi-floor exploration, dual antagonists, and 4 escape routes.
                </p>
              </div>

              <div className="rounded-xl border border-stone-800/90 bg-stone-950/70 p-6 space-y-2.5">
                <Smartphone className="w-5 h-5 text-sky-400" />
                <h3 className="text-lg font-serif font-bold text-white">Instant PWA Apps</h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Add any Strange Creation release directly onto Android, iPhone, iPad, Windows, or macOS home screens with offline caching and zero app-store delays.
                </p>
              </div>

              <div className="rounded-xl border border-stone-800/90 bg-stone-950/70 p-6 space-y-2.5">
                <Wrench className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-serif font-bold text-white">Expanding Multi-App Hub</h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Every new app, tool, or game from Strange Creation publishes straight to this studio catalog with its own launch and PWA install actions.
                </p>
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

      {/* SECTION 05: UPDATES, VERSIONING & AUTOMATIC SYNC */}
      <section id="updates" className="py-16 sm:py-20 border-b border-stone-900 bg-[#080a12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Live Installed Version Card */}
            <div className="lg:col-span-5 rounded-xl border border-stone-800 bg-stone-950/90 p-6 sm:p-7 space-y-5">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">
                  05. Automatic Updates
                </p>
                <h2 className="mt-1.5 text-2xl font-serif font-bold text-white">
                  Studio Release v{GAME_VERSION}
                </h2>
                <p className="mt-1 text-xs font-mono text-stone-400">
                  Published {GAME_RELEASE_DATE}
                </p>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm border-y border-stone-800/80 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-stone-400">Network Connection</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-stone-200">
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
                  <span className="text-stone-400">Offline PWA Cache</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-stone-200">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${swReady ? 'text-emerald-400' : 'text-stone-500'}`} />
                    {swReady ? 'Active & Validated' : 'Browser Preview'}
                  </span>
                </div>
                <div className="pt-1 text-xs text-stone-300 leading-relaxed">
                  {updateStatusMessage}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onCheckUpdates}
                  disabled={checkingUpdate}
                  className="px-4 py-2.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-60 inline-flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
                  <span>{checkingUpdate ? 'Checking...' : 'Check for Updates'}</span>
                </button>

                {updateAvailable && (
                  <button
                    type="button"
                    onClick={onApplyUpdate}
                    className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Apply Update &amp; Reload</span>
                  </button>
                )}
              </div>
            </div>

            {/* Release Notes */}
            <div className="lg:col-span-7 space-y-5">
              {RELEASE_CHANGELOG.map((rel) => (
                <article
                  key={rel.version}
                  className="rounded-xl border border-stone-800/90 bg-stone-950/60 p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-serif font-bold text-white">
                      v{rel.version} — {rel.title}
                    </h3>
                    <span className="text-xs font-mono text-stone-400">{rel.date}</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-stone-300 list-disc list-inside leading-relaxed">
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

      {/* SECTION 06: SECURITY, PRIVACY POLICY & DEVELOPER CONTACT */}
      <section id="privacy" className="py-16 sm:py-20 border-b border-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">
              06. Trust &amp; Security
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-serif font-bold text-white">
              Privacy Policy &amp; Studio Contact
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-6 space-y-3">
              <Lock className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-serif font-bold text-white">Zero Unnecessary Permissions</h3>
              <p className="text-sm text-stone-400 leading-relaxed">
                Strange Creation apps never request hidden device access, SMS, contacts, or unverified APK installers. Everything runs sandboxed over HTTPS via standard browser technology.
              </p>
            </div>

            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-6 space-y-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-serif font-bold text-white">Local Storage &amp; Ad Disclosure</h3>
              <p className="text-sm text-stone-400 leading-relaxed">
                App preferences, checkpoints, and PWA assets stay inside your browser&apos;s sandboxed storage. When Google AdSense banners are enabled on the homepage, Google may use standard ad cookies.
              </p>
            </div>

            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-6 space-y-3">
              <Info className="w-5 h-5 text-sky-400" />
              <h3 className="text-base font-serif font-bold text-white">Contact Strange Creation</h3>
              <p className="text-sm text-stone-400 leading-relaxed">
                Developed by <strong className="text-stone-200">Strange Creation</strong> (Founder:{' '}
                <strong className="text-stone-200">Soham Dnyaneshwar Lokhande</strong>). Follow releases and devlogs on YouTube (<strong className="text-stone-200">MR STRANGE 1229</strong>).
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={onRateClick}
                  className="px-3 py-1.5 rounded-md border border-amber-500/60 bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{savedRating ? `Your Rating: ${savedRating.stars}/5 · Update` : 'Rate Us'}</span>
                </button>
                <a
                  href="https://github.com/sl9156530176s7-pixel/STRANGE-CREATION-installer/issues"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
                >
                  <span>GitHub Support</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`${BASE_URL}privacy-policy.html`}
                  className="text-stone-200 hover:text-white underline underline-offset-4"
                >
                  privacy-policy.html
                </a>
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(true)}
                  className="text-stone-400 hover:text-white cursor-pointer"
                >
                  Quick Summary
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07: END-OF-PAGE CUSTOMIZABLE LINK IN BIO */}
      <section id="link-in-bio" className="py-16 sm:py-20 border-b border-stone-900 bg-[#080a12]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-sky-400">
              07. Official Creator Hub
            </p>
            <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden border-2 border-sky-500/60 shadow-[0_0_32px_rgba(56,189,248,0.28)] bg-black">
              <img
                src={strangeCreationLogoImg}
                alt="Strange Creation Official Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                {showcaseConfig.bioHeading}
              </h2>
              <p className="text-xs font-mono text-sky-400 mt-1">
                {showcaseConfig.bioHandle}
              </p>
            </div>
            {showcaseConfig.bioTagline && (
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-md mx-auto">
                {showcaseConfig.bioTagline}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleCopyBioLink()}
                className="px-3.5 py-1.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedBioLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Bio URL Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-stone-400" />
                    <span>Copy Link in Bio</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenTrailerBioEditor}
                className="px-3.5 py-1.5 rounded-lg border border-sky-800/60 bg-sky-950/40 hover:bg-sky-900/50 text-sky-200 text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
                    className="w-full text-left rounded-xl border border-stone-800 bg-stone-950/90 hover:bg-stone-900 hover:border-sky-600/70 px-4 py-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0">
                        {renderBioIcon(item.icon)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-serif font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                          {item.label}
                        </div>
                        {item.subtitle && (
                          <div className="text-xs text-stone-400 truncate">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-stone-500 group-hover:text-sky-400 shrink-0" />
                  </button>
                );
              }

              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full rounded-xl border border-stone-800 bg-stone-950/90 hover:bg-stone-900 hover:border-sky-600/70 px-4 py-3.5 flex items-center justify-between gap-3 transition-all group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0">
                      {renderBioIcon(item.icon)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-serif font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                        {item.label}
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-stone-400 truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-stone-500 group-hover:text-sky-400 shrink-0" />
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUIET COMMERCIAL STUDIO FOOTER */}
      <footer className="bg-[#05070d] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-stone-400">
          <div className="space-y-1.5">
            <div className="font-serif font-bold text-sm tracking-wider text-stone-100">
              STRANGE CREATION
            </div>
            <div>
              Official Software, AI &amp; Game Studio · Founder: Soham Dnyaneshwar Lokhande
            </div>
            <div className="font-mono text-stone-500">
              v{GAME_VERSION} · Progressive Web Apps · HTTPS Verified
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#games" className="hover:text-white">Apps Catalog</a>
            <a
              href={STRANGE_11_URL}
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
            >
              <span>STRANGE 11 AI</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a href="#trailer" className="hover:text-white">Trailer</a>
            <a href="#gallery" className="hover:text-white">Gallery</a>
            <a href="#updates" className="hover:text-white">Updates</a>
            <a href="#link-in-bio" className="hover:text-white text-sky-300">Link in Bio</a>
            <a href={`${BASE_URL}privacy-policy.html`} className="hover:text-white">Privacy Policy</a>
            <button
              type="button"
              onClick={onToggleLike}
              className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                liked ? 'text-rose-400 hover:text-rose-300' : 'text-stone-300 hover:text-rose-300'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500 text-rose-500' : 'text-rose-400'}`} />
              <span>{liked ? `Liked (${siteStats.totalLikes})` : `Like (${siteStats.totalLikes})`}</span>
            </button>
            <button
              type="button"
              onClick={onRateClick}
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{savedRating ? `Rate Us (${savedRating.stars}/5)` : 'Rate Us'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddAppForm}
              className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add App / PWA</span>
            </button>
            <button
              type="button"
              onClick={onOpenOwnerDashboard}
              className="inline-flex items-center gap-1.5 text-stone-400 hover:text-white cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-sky-400" />
              <span>Owner Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="hover:text-white cursor-pointer"
            >
              Quick View
            </button>
            <a
              href="https://youtube.com"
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
            className="absolute top-4 right-4 p-2.5 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-200 cursor-pointer border border-stone-700"
            aria-label="Close gallery preview"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
            className="hidden sm:flex p-3 rounded-full bg-stone-900/80 hover:bg-stone-800 text-white border border-stone-700 cursor-pointer mr-4"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="max-w-5xl w-full space-y-3">
            <div className="aspect-video rounded-xl overflow-hidden border border-stone-800 bg-black shadow-2xl">
              <img
                src={GALLERY_ITEMS[lightboxIndex].src}
                alt={GALLERY_ITEMS[lightboxIndex].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-sky-400">
                  {GALLERY_ITEMS[lightboxIndex].category} ({lightboxIndex + 1}/{GALLERY_ITEMS.length})
                </div>
                <div className="text-base sm:text-lg font-serif font-bold text-white">
                  {GALLERY_ITEMS[lightboxIndex].title}
                </div>
                <p className="text-xs sm:text-sm text-stone-400">{GALLERY_ITEMS[lightboxIndex].caption}</p>
              </div>
              <div className="flex sm:hidden gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
                  className="px-3 py-1.5 rounded bg-stone-900 border border-stone-700 text-xs text-white"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
                  className="px-3 py-1.5 rounded bg-stone-900 border border-stone-700 text-xs text-white"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
            className="hidden sm:flex p-3 rounded-full bg-stone-900/80 hover:bg-stone-800 text-white border border-stone-700 cursor-pointer ml-4"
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
          <div className="w-full max-w-2xl rounded-xl border border-stone-800 bg-[#0c0d14] p-6 sm:p-8 text-stone-200 max-h-[88vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-stone-800 pb-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
                  Transparency &amp; Security
                </p>
                <h2 id="privacy-policy-heading" className="text-xl font-serif font-bold text-white mt-1">
                  Privacy Policy — Strange Creation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="p-1.5 rounded hover:bg-stone-800 text-stone-400 hover:text-white cursor-pointer"
                aria-label="Close privacy policy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-stone-300 leading-relaxed">
              <p>
                <strong className="text-white">1. Data Collection:</strong> Strange Creation does not collect, sell, or transmit your personal identity, emails, IP logs, microphone audio, camera feed, or device GPS coordinates.
              </p>
              <p>
                <strong className="text-white">2. Local Storage, Offline Caching &amp; Optional Advertising:</strong> App settings, saved game checkpoints, preferences, and cached PWA assets stay locally inside your browser&apos;s sandboxed storage. When the studio owner activates Google AdSense display banners on the website homepage, Google and its partners may use cookies to serve ads.
              </p>
              <p>
                <strong className="text-white">3. Security &amp; Updates:</strong> All Strange Creation apps are served over HTTPS and updated safely via standard Service Worker manifests — we never prompt visitors to download third-party APKs.
              </p>
              <p>
                <strong className="text-white">4. Contact Studio:</strong> For support, privacy questions, or bug reports, contact founder Soham Dnyaneshwar Lokhande (Strange Creation) via our repository support page at <code className="text-stone-200">github.com/sl9156530176s7-pixel/STRANGE-CREATION-installer/issues</code>.
              </p>
            </div>

            <div className="pt-4 border-t border-stone-800 text-right">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer"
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
