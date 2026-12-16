import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { CinematicIntro } from './components/CinematicIntro';
import { MainMenu } from './components/MainMenu';
import { HUD } from './components/HUD';
import { PauseMenu } from './components/PauseMenu';
import { CinematicEnding } from './components/CinematicEnding';
import { LandingPage } from './components/LandingPage';
import { PWAInstallModal, PWAInstallTargetApp } from './components/PWAInstallModal';
import { RateUsModal, loadSavedRating, SavedPlayerRating } from './components/RateUsModal';
import { OwnerDashboardModal, DashboardTab } from './components/OwnerDashboardModal';
import { NotFoundView } from './components/NotFoundView';
import { AppSplashLoader } from './components/AppSplashLoader';
import { GameErrorBoundary } from './components/GameErrorBoundary';
import { usePWA, detectIsStandalone } from './hooks/usePWA';
import {
  DEFAULT_SITE_STATS,
  LiveScreen,
  SiteStatsRecord,
  ensureTelemetrySyncListeners,
  getLocalLiked,
  getLocalPlayerTag,
  incrementSiteStat,
  recordInstallEvent,
  subscribePublicSiteStats,
  togglePlayerLike,
  upsertLiveDeviceHeartbeat,
} from './services/analyticsService';
import {
  DEFAULT_MONETIZATION_CONFIG,
  MonetizationConfig,
  subscribeMonetizationConfig,
} from './services/monetizationService';
import {
  ShowcaseConfig,
  loadCachedShowcaseConfig,
  subscribeShowcaseConfig,
} from './services/showcaseService';
import {
  StudioAppsConfig,
  loadCachedStudioAppsConfig,
  subscribeStudioAppsConfig,
} from './services/studioCatalogService';
import {
  AnnouncementsConfig,
  loadCachedAnnouncementsConfig,
  subscribeAnnouncementsConfig,
} from './services/communityService';
import { gameState } from './game/gameState';
import { soundManager } from './audio/SoundManager';
import { InteractiveObject } from './game/houseGeometry';

function getResolvedBasePath(): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  if (!rawBase.startsWith('.')) {
    return rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  }
  if (typeof window !== 'undefined') {
    const pathname = window.location.pathname || '/';
    if (pathname === '/STRANGE-CREATION-installer') {
      return '/STRANGE-CREATION-installer/';
    }
    try {
      const resolved = new URL('.', window.location.href).pathname;
      return resolved.endsWith('/') ? resolved : `${resolved}/`;
    } catch {
      return '/';
    }
  }
  return '/';
}

function checkIsNotFoundPath(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname || '/';
  const resolvedBase = getResolvedBasePath();
  const cleanResolvedBase = resolvedBase.endsWith('/') ? resolvedBase.slice(0, -1) : resolvedBase;
  const allowedPaths = new Set([
    '/',
    '/index.html',
    '/STRANGE-CREATION-installer',
    '/STRANGE-CREATION-installer/',
    '/STRANGE-CREATION-installer/index.html',
    resolvedBase,
    `${resolvedBase}index.html`,
    cleanResolvedBase || '/',
    `${cleanResolvedBase}/index.html`,
  ]);
  return !allowedPaths.has(pathname);
}

const GameCanvas = lazy(() =>
  import('./components/GameCanvas').then((m) => ({ default: m.GameCanvas }))
);

type GameMode = 'landing' | 'intro' | 'menu' | 'playing' | 'paused' | 'ending';

export default function App() {
  const [mode, setMode] = useState<GameMode>(() => (detectIsStandalone() ? 'intro' : 'landing'));
  const [sessionKey, setSessionKey] = useState(0);
  const [isContinueSession, setIsContinueSession] = useState(false);
  const [currentInteractive, setCurrentInteractive] = useState<InteractiveObject | null>(null);
  const [killEvent, setKillEvent] = useState<{ killer: 'tatya' | 'ghost'; key: number } | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [installTargetApp, setInstallTargetApp] = useState<PWAInstallTargetApp | null>(null);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showOwnerDashboard, setShowOwnerDashboard] = useState<boolean>(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('owner') === '1'
  );
  const [ownerDashboardTab, setOwnerDashboardTab] = useState<DashboardTab>('downloads');
  const [savedRating, setSavedRating] = useState<SavedPlayerRating | null>(() => loadSavedRating());
  const [hasSave, setHasSave] = useState<boolean>(() => gameState.hasSave());
  const [liked, setLiked] = useState<boolean>(() => getLocalLiked());
  const [likePending, setLikePending] = useState(false);
  const [siteStats, setSiteStats] = useState<SiteStatsRecord>(DEFAULT_SITE_STATS);
  const [monetizationConfig, setMonetizationConfig] = useState<MonetizationConfig>(
    DEFAULT_MONETIZATION_CONFIG
  );
  const [showcaseConfig, setShowcaseConfig] = useState<ShowcaseConfig>(() => loadCachedShowcaseConfig());
  const [studioAppsConfig, setStudioAppsConfig] = useState<StudioAppsConfig>(() =>
    loadCachedStudioAppsConfig()
  );
  const [announcementsConfig, setAnnouncementsConfig] = useState<AnnouncementsConfig>(() =>
    loadCachedAnnouncementsConfig()
  );
  const [isNotFoundRoute, setIsNotFoundRoute] = useState<boolean>(() =>
    detectIsStandalone() ? false : checkIsNotFoundPath()
  );

  const {
    canPromptInstall,
    isStandalone,
    isInstalled,
    isIOS,
    isOnline,
    swReady,
    updateAvailable,
    checkingUpdate,
    updateStatusMessage,
    promptNativeInstall,
    checkForUpdates,
    applyUpdate,
  } = usePWA();

  const killEventRef = React.useRef(killEvent);
  killEventRef.current = killEvent;

  useEffect(() => {
    const rootEl = document.getElementById('root');
    if (rootEl) rootEl.dataset.kalapurMounted = '1';
    soundManager.setVolumes(
      gameState.settings.masterVolume,
      gameState.settings.musicVolume,
      gameState.settings.sfxVolume
    );
    soundManager.syncSongSetting(gameState.settings.songEnabled);
  }, []);


  // Keep body scroll & touch-action matched cleanly to landing vs 3D gameplay
  useEffect(() => {
    if (mode === 'landing') {
      document.body.classList.remove('overflow-hidden', 'touch-none', 'select-none');
      soundManager.stopWebsiteAudio();
    } else {
      document.body.classList.add('overflow-hidden', 'touch-none', 'select-none');
    }
    setHasSave(gameState.hasSave());
  }, [mode]);

  const currentLiveScreen: LiveScreen =
    mode === 'landing'
      ? 'website'
      : mode === 'playing'
      ? 'playing'
      : mode === 'ending'
      ? 'ending'
      : 'menu';

  // Sync owner-controlled Google AdSense & Trailer/Bio settings cleanly while online
  useEffect(() => {
    if (mode !== 'landing' || !isOnline) return;
    const unsubAds = subscribeMonetizationConfig(
      (cfg) => setMonetizationConfig(cfg),
      () => {
        // Silently retain inactive default if offline or unreachable
      }
    );
    const unsubShowcase = subscribeShowcaseConfig(
      (cfg) => setShowcaseConfig(cfg),
      () => {
        // Silently retain cached default if offline or unreachable
      }
    );
    const unsubStudioApps = subscribeStudioAppsConfig(
      (cfg) => setStudioAppsConfig(cfg),
      () => {
        // Silently retain cached default if offline or unreachable
      }
    );
    const unsubAnnouncements = subscribeAnnouncementsConfig(
      (cfg) => setAnnouncementsConfig(cfg),
      () => {
        // Silently retain cached default if offline or unreachable
      }
    );
    return () => {
      unsubAds();
      unsubShowcase();
      unsubStudioApps();
      unsubAnnouncements();
    };
  }, [mode, isOnline]);

  // Subscribe to public global likes & gameplay counters cleanly while online
  useEffect(() => {
    if (!isOnline) return;
    ensureTelemetrySyncListeners();
    const unsub = subscribePublicSiteStats(
      (stats) => setSiteStats(stats),
      () => {
        // Retain last known stats if offline or unreachable
      }
    );
    return () => unsub();
  }, [isOnline]);

  // Record 1 visit per browser session & send periodic live presence heartbeats
  useEffect(() => {
    if (!isOnline) return;
    try {
      const visitKey = 'kalapur_session_visit_logged_v1';
      if (sessionStorage.getItem(visitKey) !== '1') {
        sessionStorage.setItem(visitKey, '1');
        void incrementSiteStat('totalVisits');
      }
    } catch {
      // Ignore storage errors
    }
  }, [isOnline]);

  useEffect(() => {
    void upsertLiveDeviceHeartbeat(currentLiveScreen, {
      isInstalled: isInstalled || isStandalone,
      playerTag: savedRating?.playerTag || getLocalPlayerTag(),
    });

    if (!isOnline) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void upsertLiveDeviceHeartbeat(currentLiveScreen, {
          isInstalled: isInstalled || isStandalone,
        });
      }
    }, 45000);
    return () => window.clearInterval(interval);
  }, [currentLiveScreen, isInstalled, isStandalone, isOnline, savedRating?.playerTag]);

  // Initialize Audio & Global Esc key for pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (
          killEventRef.current ||
          gameState.isDayTransitioning ||
          gameState.isGameOver ||
          gameState.isVictory
        ) {
          return;
        }
        setMode((prev) => {
          if (prev === 'playing') {
            if (gameState.activeDiaryNote) {
              gameState.activeDiaryNote = null;
              gameState.notify();
              return prev;
            }
            if (gameState.showBlueprintMap) {
              gameState.showBlueprintMap = false;
              gameState.notify();
              return prev;
            }
            return 'paused';
          }
          if (prev === 'paused') return 'playing';
          return prev;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Listen for final escape victory
    const handleEscaped = () => {
      setKillEvent(null);
      setMode('ending');
      void upsertLiveDeviceHeartbeat('ending', { incrementEscapes: true });
      void incrementSiteStat('totalEscapes');
    };
    window.addEventListener('kalapur:escaped', handleEscaped);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('kalapur:escaped', handleEscaped);
    };
  }, []);

  const requestLandscapeFullscreen = () => {
    const isTouch =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);
    if (!isTouch) return;
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement && docEl.requestFullscreen) {
        docEl
          .requestFullscreen()
          .then(() => {
            (screen.orientation as { lock?: (o: string) => Promise<void> })?.lock?.('landscape')?.catch?.(() => {});
          })
          .catch(() => {});
      } else {
        (screen.orientation as { lock?: (o: string) => Promise<void> })?.lock?.('landscape')?.catch?.(() => {});
      }
    } catch {
      // Ignore unsupported browsers
    }
  };

  const handleStartPlay = useCallback(() => {
    requestLandscapeFullscreen();
    soundManager.init();
    soundManager.setSongEnabled(gameState.settings.songEnabled);
    gameState.resetGame();
    setKillEvent(null);
    setIsContinueSession(false);
    setSessionKey((k) => k + 1);
    setMode('playing');
    soundManager.setMusicMood('explore');
    gameState.showSubtitle('Step 1: Search drawers [E] for Keys & Parts, or grab the Photo Frame in 2F Sanctum.', 5500);
    void upsertLiveDeviceHeartbeat('playing', { incrementGames: true });
    void incrementSiteStat('totalGamesStarted');
  }, []);

  const handleContinue = useCallback(() => {
    requestLandscapeFullscreen();
    const saved = gameState.loadGame();
    if (saved) {
      soundManager.init();
      soundManager.setSongEnabled(gameState.settings.songEnabled);
      setKillEvent(null);
      setIsContinueSession(true);
      setSessionKey((k) => k + 1);
      setMode('playing');
      soundManager.setMusicMood('explore');
      gameState.showSubtitle('Resumed from latest checkpoint.', 4000);
      void upsertLiveDeviceHeartbeat('playing', { incrementGames: true });
      void incrementSiteStat('totalGamesStarted');
    } else {
      handleStartPlay();
    }
  }, [handleStartPlay]);

  const handleToggleLike = useCallback(async () => {
    if (likePending) return;
    setLikePending(true);
    const optimisticNext = !liked;
    setLiked(optimisticNext);
    setSiteStats((prev) => ({
      ...prev,
      totalLikes: Math.max(0, prev.totalLikes + (optimisticNext ? 1 : -1)),
    }));
    try {
      const confirmed = await togglePlayerLike(
        currentLiveScreen,
        savedRating?.playerTag || getLocalPlayerTag()
      );
      setLiked(confirmed);
    } finally {
      setLikePending(false);
    }
  }, [likePending, liked, currentLiveScreen, savedRating?.playerTag]);

  const handleReplayIntro = () => {
    setMode('intro');
  };

  const handleCatchPlayer = useCallback((killer: 'tatya' | 'ghost') => {
    const eventKey = Date.now();
    setKillEvent({ killer, key: eventKey });
    window.setTimeout(() => {
      setKillEvent((cur) => (cur && cur.key === eventKey ? null : cur));
    }, 1950);
  }, []);

  const handleSaveProgress = useCallback(() => {
    // Save checkpoint at live player coordinates
    gameState.saveGame(
      [...gameState.checkpointPos] as [number, number, number],
      gameState.checkpointRot
    );
    setHasSave(gameState.hasSave());
  }, []);

  const handleInstallClick = useCallback(async () => {
    setInstallTargetApp(null);
    const result = await promptNativeInstall();
    if (result === 'unavailable') {
      void recordInstallEvent('install_guide_opened');
      setShowInstallModal(true);
    }
  }, [promptNativeInstall]);

  const handleInstallAppTarget = useCallback((target: PWAInstallTargetApp) => {
    void recordInstallEvent('install_guide_opened', savedRating?.playerTag || getLocalPlayerTag());
    setInstallTargetApp(target);
    setShowInstallModal(true);
  }, [savedRating?.playerTag]);

  if (isNotFoundRoute) {
    return (
      <NotFoundView
        onReturnHome={() => {
          const homeUrl = getResolvedBasePath();
          window.history.replaceState({}, '', homeUrl);
          setIsNotFoundRoute(false);
        }}
      />
    );
  }

  if (mode === 'landing') {
    return (
      <>
        <LandingPage
          onPlayGame={() => {
            window.scrollTo(0, 0);
            setMode('intro');
          }}
          onContinueGame={handleContinue}
          hasSave={hasSave}
          onInstallClick={handleInstallClick}
          onInstallAppTarget={handleInstallAppTarget}
          canPromptInstall={canPromptInstall}
          isInstalled={isInstalled}
          isStandalone={isStandalone}
          isOnline={isOnline}
          swReady={swReady}
          updateAvailable={updateAvailable}
          checkingUpdate={checkingUpdate}
          updateStatusMessage={updateStatusMessage}
          onCheckUpdates={() => void checkForUpdates(false)}
          onApplyUpdate={applyUpdate}
          onRateClick={() => setShowRateModal(true)}
          savedRating={savedRating}
          liked={liked}
          onToggleLike={() => void handleToggleLike()}
          siteStats={siteStats}
          onOpenOwnerDashboard={() => {
            setOwnerDashboardTab('downloads');
            setShowOwnerDashboard(true);
          }}
          onOpenDownloaders={() => {
            setOwnerDashboardTab('downloads');
            setShowOwnerDashboard(true);
          }}
          onOpenTrailerBioEditor={() => {
            setOwnerDashboardTab('showcase');
            setShowOwnerDashboard(true);
          }}
          onOpenAddAppForm={() => {
            setOwnerDashboardTab('apps');
            setShowOwnerDashboard(true);
          }}
          monetizationConfig={monetizationConfig}
          showcaseConfig={showcaseConfig}
          studioApps={studioAppsConfig.apps}
          announcements={announcementsConfig.items}
        />
        <PWAInstallModal
          open={showInstallModal}
          isIOS={isIOS}
          canPromptInstall={canPromptInstall}
          onTriggerNativeInstall={() => void handleInstallClick()}
          targetApp={installTargetApp}
          onClose={() => {
            setShowInstallModal(false);
            setInstallTargetApp(null);
          }}
        />
        <RateUsModal
          open={showRateModal}
          onClose={() => setShowRateModal(false)}
          onSaved={(rating) => setSavedRating(rating)}
        />
        <OwnerDashboardModal
          open={showOwnerDashboard}
          initialTab={ownerDashboardTab}
          onClose={() => setShowOwnerDashboard(false)}
        />
      </>
    );
  }

  return (
    <GameErrorBoundary onReturnHome={() => setMode('landing')}>
      <main className="relative w-screen h-screen bg-black overflow-hidden select-none">
        {/* 3D WebGL Canvas Layer (lazy-loaded with splash fallback & error boundary) */}
        {mode !== 'intro' && (
          <Suspense fallback={<AppSplashLoader />}>
            <GameCanvas
              mode={mode}
              sessionKey={sessionKey}
              isContinueSession={isContinueSession}
              onCatchPlayer={handleCatchPlayer}
              onInteractiveChange={setCurrentInteractive}
              onSaveProgress={handleSaveProgress}
            />
          </Suspense>
        )}

        {/* 1. CINEMATIC INTRO (Preserved) */}
        {mode === 'intro' && (
          <CinematicIntro onComplete={() => setMode('menu')} />
        )}

        {/* 2. MAIN MENU (Preserved + Website & Update Banner) */}
        {mode === 'menu' && (
          <MainMenu
            onPlay={handleStartPlay}
            onContinue={handleContinue}
            onReplayIntro={handleReplayIntro}
            onBackToWebsite={() => {
              soundManager.stopWebsiteAudio();
              setMode('landing');
            }}
            onInstallApp={!isInstalled && !isStandalone ? handleInstallClick : undefined}
            onRateUs={() => setShowRateModal(true)}
            liked={liked}
            totalLikes={siteStats.totalLikes}
            onToggleLike={() => void handleToggleLike()}
            updateAvailable={updateAvailable}
            checkingUpdate={checkingUpdate}
            updateStatusMessage={updateStatusMessage}
            onCheckUpdates={() => void checkForUpdates(false)}
            onApplyUpdate={applyUpdate}
          />
        )}

        {/* 3. IN-GAME HUD */}
        {mode === 'playing' && (
          <HUD
            currentInteractive={currentInteractive}
            onPause={() => {
              if (killEvent || gameState.isDayTransitioning || gameState.isGameOver || gameState.isVictory) {
                return;
              }
              setMode('paused');
            }}
            onPlayAgain={handleStartPlay}
            onMainMenu={() => {
              setKillEvent(null);
              soundManager.setHeartbeatRate(70, false);
              soundManager.stopTatyaVoiceChant();
              soundManager.setMusicMood('menu');
              soundManager.stopTatyaTrack();
              setMode('menu');
            }}
          />
        )}

        {/* 4. PAUSE MENU */}
        {mode === 'paused' && (
          <PauseMenu
            onResume={() => setMode('playing')}
            onSave={handleSaveProgress}
            onMainMenu={() => {
              setKillEvent(null);
              soundManager.setHeartbeatRate(70, false);
              soundManager.stopTatyaVoiceChant();
              soundManager.setMusicMood('menu');
              soundManager.stopTatyaTrack();
              setMode('menu');
            }}
          />
        )}

        {/* 5. CINEMATIC ENDING */}
        {mode === 'ending' && (
          <CinematicEnding
            onRestart={handleStartPlay}
            onMainMenu={() => {
              soundManager.setHeartbeatRate(70, false);
              soundManager.stopTatyaVoiceChant();
              soundManager.setMusicMood('menu');
              soundManager.stopTatyaTrack();
              setMode('menu');
            }}
          />
        )}

        {/* Fullscreen Villain Kill, Knife/Claw Slash & Double Bite Animation Overlay */}
        {killEvent && (
          <div
            key={killEvent.key}
            className="fixed inset-0 z-50 pointer-events-none overflow-hidden kill-shake-layer"
          >
            {/* Pulsing Crimson Blood Vignette (transparent center so 3D villain face & jaw fill view!) */}
            <div
              className="absolute inset-0 kill-blood-pulse"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(120,0,0,0.08) 28%, rgba(153,15,15,0.62) 68%, rgba(45,0,0,0.95) 100%)',
                boxShadow: 'inset 0 0 110px rgba(220, 20, 20, 0.95)',
              }}
            />

            {/* Diagonal Knife / Claw Slash Marks Across Viewport */}
            <svg
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
            >
              <g fill="none" strokeLinecap="round">
                <path
                  d="M 80 40 Q 480 280 930 550"
                  stroke="#ef4444"
                  strokeWidth="18"
                  className="kill-slash-left"
                  style={{ filter: 'drop-shadow(0 0 14px #dc2626)' }}
                />
                <path
                  d="M 140 20 Q 520 250 960 490"
                  stroke="#fca5a5"
                  strokeWidth="6"
                  className="kill-slash-left"
                />
                {killEvent.killer === 'ghost' && (
                  <path
                    d="M 35 95 Q 450 320 880 585"
                    stroke="#b91c1c"
                    strokeWidth="14"
                    className="kill-slash-left"
                  />
                )}
                <path
                  d="M 920 45 Q 510 270 70 555"
                  stroke="#dc2626"
                  strokeWidth="20"
                  className="kill-slash-right"
                  style={{ filter: 'drop-shadow(0 0 16px #991b1b)' }}
                />
                <path
                  d="M 865 25 Q 485 240 45 500"
                  stroke="#fecaca"
                  strokeWidth="6"
                  className="kill-slash-right"
                />
              </g>
            </svg>

            {/* Animated Upper Fangs / Teeth Slamming Down on Screen Bite */}
            <svg
              viewBox="0 0 1000 220"
              preserveAspectRatio="none"
              className="absolute top-0 left-0 w-full h-[38%] kill-upper-jaw drop-shadow-[0_14px_24px_rgba(0,0,0,0.95)]"
            >
              <path
                d="M0,0 L1000,0 L1000,72 L935,145 L875,65 L805,182 L735,68 L660,155 L590,62 L500,192 L410,62 L340,155 L265,68 L195,182 L125,65 L65,145 L0,72 Z"
                fill="#e7dfd1"
                stroke="#7f1d1d"
                strokeWidth="6"
              />
              <path
                d="M0,0 L1000,0 L1000,36 L0,36 Z"
                fill="#450a0a"
              />
            </svg>

            {/* Animated Lower Fangs / Jaw Snapping Up on Screen Bite */}
            <svg
              viewBox="0 0 1000 220"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-0 w-full h-[38%] kill-lower-jaw drop-shadow-[0_-14px_24px_rgba(0,0,0,0.95)]"
            >
              <path
                d="M0,220 L1000,220 L1000,148 L935,75 L875,155 L805,38 L735,152 L660,65 L590,158 L500,28 L410,158 L340,65 L265,152 L195,38 L125,155 L65,75 L0,148 Z"
                fill="#dfd5c5"
                stroke="#7f1d1d"
                strokeWidth="6"
              />
              <path
                d="M0,220 L1000,220 L1000,184 L0,184 Z"
                fill="#450a0a"
              />
            </svg>

            {/* Killer Strike Callout Banner (Anchored cleanly at bottom so villain face stays clear!) */}
            <div className="absolute inset-x-0 bottom-8 sm:bottom-12 flex flex-col items-center justify-center px-4 text-center">
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-red-500 font-serif tracking-widest drop-shadow-[0_0_24px_#000]">
                {killEvent.killer === 'tatya'
                  ? 'TATYA VINCHU STABBED & BIT YOU!'
                  : 'KALAPUR GHOST MAULED & BIT YOU!'}
              </h2>
              <p className="text-red-200 font-mono text-[11px] sm:text-xs uppercase tracking-[0.28em] mt-2 drop-shadow-[0_2px_6px_#000]">
                {killEvent.killer === 'tatya'
                  ? '"OM PHAT SWAHA!" • NEXT DAY AWAKENING...'
                  : '"NO ONE ESCAPES KALAPUR!" • NEXT DAY AWAKENING...'}
              </p>
            </div>
          </div>
        )}

        <PWAInstallModal
          open={showInstallModal}
          isIOS={isIOS}
          canPromptInstall={canPromptInstall}
          onTriggerNativeInstall={() => void handleInstallClick()}
          targetApp={installTargetApp}
          onClose={() => {
            setShowInstallModal(false);
            setInstallTargetApp(null);
          }}
        />
        <RateUsModal
          open={showRateModal}
          onClose={() => setShowRateModal(false)}
          onSaved={(rating) => setSavedRating(rating)}
        />
      </main>
    </GameErrorBoundary>
  );
}
