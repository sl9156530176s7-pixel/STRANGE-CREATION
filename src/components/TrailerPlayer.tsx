import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  Link2,
  Film,
  Upload,
  ArrowDown,
} from 'lucide-react';
import {
  DEFAULT_SHOWCASE_CONFIG,
  ShowcaseConfig,
  parseTrailerVideoUrl,
} from '../services/showcaseService';

interface TrailerScene {
  src: string;
  title: string;
  subtitle: string;
  duration: number;
  zoomStart: number;
  zoomEnd: number;
  panX: number;
  flashAt?: number;
}

const BASE_URL = import.meta.env.BASE_URL;

const TRAILER_SCENES: TrailerScene[] = [
  {
    src: `${BASE_URL}screenshots/poster-wide.jpg`,
    title: 'STRANGE CREATION PRESENTS',
    subtitle: 'Four floors of ancestral dread behind locked teakwood doors.',
    duration: 7,
    zoomStart: 1.0,
    zoomEnd: 1.08,
    panX: 0,
  },
  {
    src: `${BASE_URL}screenshots/gameplay-haveli.jpg`,
    title: 'EXPLORE THE KALAPUR HAVELI',
    subtitle: 'Search drawers, salvage keys, and keep your flashlight battery alive.',
    duration: 8,
    zoomStart: 1.02,
    zoomEnd: 1.12,
    panX: -18,
    flashAt: 3.4,
  },
  {
    src: `${BASE_URL}screenshots/character-tatya.jpg`,
    title: 'OUTRUN TATYA VINCHU & THE GHOST',
    subtitle: 'Play solo against 1 ghost or face both haunting every staircase.',
    duration: 8,
    zoomStart: 1.05,
    zoomEnd: 1.16,
    panX: 16,
    flashAt: 2.2,
  },
  {
    src: `${BASE_URL}screenshots/environment-sanctum.jpg`,
    title: 'SANCTUARY IN THE PUJA SHRINE',
    subtitle: 'The sacred mantra ward holds the Kalapur Ghost at bay — rest before the final run.',
    duration: 7,
    zoomStart: 1.0,
    zoomEnd: 1.09,
    panX: -10,
  },
  {
    src: `${BASE_URL}screenshots/action-escape.jpg`,
    title: 'FOUR ROUTES OUT ALIVE',
    subtitle: 'Iron Gate • Walk-In Mumbai Bus • River Crypt Boat • Alien UFO Beam.',
    duration: 8,
    zoomStart: 1.03,
    zoomEnd: 1.13,
    panX: 14,
    flashAt: 4.5,
  },
];

const TOTAL_DURATION = TRAILER_SCENES.reduce((acc, s) => acc + s.duration, 0);

interface TrailerPlayerProps {
  onPlayGame?: () => void;
  showcase?: ShowcaseConfig;
  onScrollToBio?: () => void;
  onCustomizeTrailer?: () => void;
}

export const TrailerPlayer: React.FC<TrailerPlayerProps> = ({
  onPlayGame,
  showcase = DEFAULT_SHOWCASE_CONFIG,
  onScrollToBio,
  onCustomizeTrailer,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [imagesReady, setImagesReady] = useState(false);
  const [trailerEnded, setTrailerEnded] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [forceBuiltinPreview, setForceBuiltinPreview] = useState(false);

  const activeRawUrl = forceBuiltinPreview
    ? ''
    : localPreviewUrl || showcase.trailerVideoUrl || '';
  const parsedSource = parseTrailerVideoUrl(activeRawUrl);

  // Cleanup any local preview blob URL
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  // Reset end overlay when source switches
  useEffect(() => {
    setTrailerEnded(false);
    setIsPlaying(false);
  }, [activeRawUrl]);

  // Preload built-in trailer scene bitmaps & audio track
  useEffect(() => {
    let cancelled = false;
    const loaded: HTMLImageElement[] = new Array(TRAILER_SCENES.length);
    let count = 0;

    TRAILER_SCENES.forEach((scene, idx) => {
      const img = new Image();
      img.src = scene.src;
      img.onload = () => {
        if (cancelled) return;
        loaded[idx] = img;
        count += 1;
        if (count === TRAILER_SCENES.length) {
          imagesRef.current = loaded;
          setImagesReady(true);
        }
      };
      img.onerror = () => {
        count += 1;
        if (count === TRAILER_SCENES.length && !cancelled) {
          imagesRef.current = loaded;
          setImagesReady(true);
        }
      };
    });

    const audio = new Audio(`${BASE_URL}assets/aistudio/Count_the_Doors_e8e142b1.mp3`);
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;

    return () => {
      cancelled = true;
      audio.pause();
      audio.src = '';
    };
  }, []);

  const drawFrame = useCallback((t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    let acc = 0;
    let sceneIdx = 0;
    let localT = 0;
    for (let i = 0; i < TRAILER_SCENES.length; i++) {
      const s = TRAILER_SCENES[i];
      if (t < acc + s.duration || i === TRAILER_SCENES.length - 1) {
        sceneIdx = i;
        localT = Math.max(0, Math.min(s.duration, t - acc));
        break;
      }
      acc += s.duration;
    }

    const scene = TRAILER_SCENES[sceneIdx];
    const progress = localT / scene.duration;
    const img = imagesRef.current[sceneIdx];

    ctx.fillStyle = '#060810';
    ctx.fillRect(0, 0, w, h);

    if (img && img.complete && img.naturalWidth > 0) {
      const zoom = scene.zoomStart + (scene.zoomEnd - scene.zoomStart) * progress;
      const offsetX = scene.panX * progress;
      const drawW = w * zoom;
      const drawH = h * zoom;
      const dx = (w - drawW) / 2 + offsetX;
      const dy = (h - drawH) / 2;

      ctx.save();
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    }

    if (scene.flashAt !== undefined) {
      const dist = Math.abs(localT - scene.flashAt);
      if (dist < 0.16) {
        const alpha = (1 - dist / 0.16) * 0.45;
        ctx.fillStyle = `rgba(225, 235, 255, ${alpha})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    const grad = ctx.createLinearGradient(0, h * 0.35, 0, h);
    grad.addColorStop(0, 'rgba(6, 8, 16, 0.05)');
    grad.addColorStop(0.65, 'rgba(6, 8, 16, 0.68)');
    grad.addColorStop(1, 'rgba(6, 8, 16, 0.94)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const fadeEdge = Math.min(localT / 0.55, (scene.duration - localT) / 0.55, 1);
    const captionAlpha = Math.max(0, Math.min(1, fadeEdge));

    ctx.save();
    ctx.globalAlpha = captionAlpha;
    ctx.fillStyle = '#ef4444';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(`0${sceneIdx + 1} / 0${TRAILER_SCENES.length}`, 56, h - 134);

    ctx.fillStyle = '#f5f5f4';
    ctx.font = '900 42px "Cinzel", Georgia, serif';
    ctx.fillText(scene.title, 56, h - 88);

    ctx.fillStyle = '#d6d3d1';
    ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(scene.subtitle, 56, h - 50);
    ctx.restore();

    if (fadeEdge < 0.85) {
      ctx.fillStyle = `rgba(6, 8, 16, ${(1 - fadeEdge) * 0.7})`;
      ctx.fillRect(0, 0, w, h);
    }
  }, []);

  useEffect(() => {
    if (imagesReady && parsedSource.type === 'builtin') {
      drawFrame(elapsedRef.current);
    }
  }, [imagesReady, parsedSource.type, drawFrame]);

  useEffect(() => {
    if (parsedSource.type !== 'builtin') {
      audioRef.current?.pause();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      audioRef.current?.pause();
      return;
    }

    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      audioRef.current.play().catch(() => {});
    }

    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      elapsedRef.current += dt;

      if (elapsedRef.current >= TOTAL_DURATION) {
        elapsedRef.current = TOTAL_DURATION;
        setCurrentTime(TOTAL_DURATION);
        setIsPlaying(false);
        setTrailerEnded(true);
        drawFrame(TOTAL_DURATION - 0.05);
        return;
      }

      setCurrentTime(elapsedRef.current);
      drawFrame(elapsedRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, isMuted, parsedSource.type, drawFrame]);

  const togglePlay = () => {
    if (trailerEnded) {
      handleRestart();
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    setTrailerEnded(false);
    if (parsedSource.type === 'video' && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      return;
    }
    elapsedRef.current = 0;
    setCurrentTime(0);
    if (audioRef.current) audioRef.current.currentTime = 0;
    drawFrame(0);
    setIsPlaying(true);
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setTrailerEnded(false);
    elapsedRef.current = val;
    setCurrentTime(val);
    drawFrame(val);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleLocalVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    const nextUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(nextUrl);
    setForceBuiltinPreview(false);
    setTrailerEnded(false);
    e.target.value = '';
  };

  const formatSec = (s: number) => {
    const secs = Math.floor(s);
    const m = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const renderEndOverlay = () => (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#060810]/90 backdrop-blur-sm p-5 text-center space-y-4">
      <div className="space-y-1 max-w-lg">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-red-400">
          Trailer Complete • {showcase.bioHandle}
        </p>
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
          Enter Kalapur Haveli or Visit Link in Bio
        </h3>
        <p className="text-xs sm:text-sm text-stone-300">
          {showcase.bioTagline}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onPlayGame && (
          <button
            type="button"
            onClick={onPlayGame}
            className="px-5 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs sm:text-sm font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 transition-colors"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Play Game Now</span>
          </button>
        )}

        {onScrollToBio && (
          <button
            type="button"
            onClick={onScrollToBio}
            className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-black text-xs sm:text-sm font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 transition-colors"
          >
            <Link2 className="w-4 h-4" />
            <span>Open Link in Bio</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleRestart}
          className="px-4 py-2.5 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs sm:text-sm font-semibold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative w-full aspect-video rounded-xl overflow-hidden border border-stone-800 bg-[#060810] shadow-[0_24px_80px_rgba(0,0,0,0.8)] group"
      >
        {/* 1. YouTube Trailer Embed */}
        {parsedSource.type === 'youtube' && (
          <iframe
            src={parsedSource.embedUrl}
            title={showcase.trailerTitle || 'The Curse of Kalapur Official Trailer'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0 block"
          />
        )}

        {/* 2. Direct MP4 / WebM or Local Video File */}
        {parsedSource.type === 'video' && (
          <>
            <video
              ref={videoRef}
              src={parsedSource.src}
              controls
              playsInline
              poster={`${BASE_URL}screenshots/poster-wide.jpg`}
              onEnded={() => setTrailerEnded(true)}
              onPlay={() => setTrailerEnded(false)}
              className="w-full h-full object-cover bg-black block"
            />
            {trailerEnded && renderEndOverlay()}
          </>
        )}

        {/* 3. Built-in Animated Canvas Trailer */}
        {parsedSource.type === 'builtin' && (
          <>
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              onClick={togglePlay}
              className="w-full h-full object-cover cursor-pointer block"
            />

            {/* Big Center Play Button when Paused before end */}
            {!isPlaying && !trailerEnded && (
              <div
                onClick={togglePlay}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 cursor-pointer transition-opacity"
              >
                <button
                  type="button"
                  aria-label="Play official trailer"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-red-700/95 hover:bg-red-600 border-2 border-red-400/70 flex items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.65)] transition-transform hover:scale-105 cursor-pointer"
                >
                  <Play className="w-9 h-9 sm:w-10 sm:h-10 text-white fill-white ml-1" />
                </button>
                <span className="mt-4 text-xs sm:text-sm font-mono uppercase tracking-[0.22em] text-stone-200 bg-black/65 px-3.5 py-1.5 rounded">
                  Watch Official Trailer ({formatSec(TOTAL_DURATION)})
                </span>
              </div>
            )}

            {/* End-of-Trailer Overlay with Link in Bio CTA */}
            {trailerEnded && renderEndOverlay()}

            {/* Bottom Transport Controls */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 py-3 flex items-center gap-3 z-10">
              <button
                type="button"
                onClick={togglePlay}
                className="p-2 rounded-lg bg-stone-900/90 hover:bg-red-800 text-white border border-stone-700/80 cursor-pointer transition-colors"
                aria-label={isPlaying ? 'Pause trailer' : 'Play trailer'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="p-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-300 border border-stone-700/80 cursor-pointer transition-colors"
                aria-label="Restart trailer"
                title="Restart trailer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={0}
                max={TOTAL_DURATION}
                step={0.1}
                value={currentTime}
                onChange={handleScrub}
                aria-label="Trailer timeline"
                className="flex-1 accent-red-600 h-1.5 bg-stone-800 rounded cursor-pointer"
              />

              <span className="text-[11px] font-mono text-stone-300 tabular-nums hidden sm:inline">
                {formatSec(currentTime)} / {formatSec(TOTAL_DURATION)}
              </span>

              <button
                type="button"
                onClick={toggleMute}
                className="p-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700/80 cursor-pointer transition-colors"
                aria-label={isMuted ? 'Unmute trailer sound' : 'Mute trailer sound'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {onPlayGame && (
                <button
                  type="button"
                  onClick={onPlayGame}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-800/90 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Play Now
                </button>
              )}

              <button
                type="button"
                onClick={handleFullscreen}
                className="p-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700/80 cursor-pointer transition-colors"
                aria-label="Toggle fullscreen trailer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Compact Trailer Source & End-of-Page Link-in-Bio Utility Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleLocalVideoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg border border-stone-800 bg-stone-950 hover:bg-stone-900 hover:border-stone-700 text-stone-200 font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-red-400" />
            <span>Preview Video File</span>
          </button>

          {(localPreviewUrl || showcase.trailerVideoUrl) && (
            <button
              type="button"
              onClick={() => {
                if (localPreviewUrl) {
                  URL.revokeObjectURL(localPreviewUrl);
                  setLocalPreviewUrl(null);
                  setForceBuiltinPreview(false);
                } else {
                  setForceBuiltinPreview((v) => !v);
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-stone-800 bg-stone-950 hover:bg-stone-900 text-stone-300 font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Film className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {localPreviewUrl
                  ? 'Clear Local Preview'
                  : forceBuiltinPreview
                  ? 'Show Custom Trailer Video'
                  : 'Show Built-In Game Trailer'}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onScrollToBio && (
            <button
              type="button"
              onClick={onScrollToBio}
              className="px-3 py-1.5 rounded-lg border border-stone-800 bg-stone-950 hover:bg-stone-900 text-stone-200 font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Link2 className="w-3.5 h-3.5 text-red-400" />
              <span>Jump to Link in Bio</span>
            </button>
          )}
          {onCustomizeTrailer && (
            <button
              type="button"
              onClick={onCustomizeTrailer}
              className="px-3 py-1.5 rounded-lg border border-red-900/60 bg-red-950/40 hover:bg-red-900/50 text-red-200 font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Customize Trailer &amp; Bio</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
