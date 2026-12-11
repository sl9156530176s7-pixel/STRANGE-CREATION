import React, { useState } from 'react';
import {
  X,
  Share,
  PlusSquare,
  Smartphone,
  Monitor,
  ShieldCheck,
  MoreVertical,
  Download,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';

export interface PWAInstallTargetApp {
  name: string;
  url?: string;
  isExternal?: boolean;
}

interface PWAInstallModalProps {
  open: boolean;
  isIOS: boolean;
  canPromptInstall?: boolean;
  onTriggerNativeInstall?: () => void;
  targetApp?: PWAInstallTargetApp | null;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  open,
  isIOS,
  canPromptInstall = false,
  onTriggerNativeInstall,
  targetApp,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!open) return null;

  const appName = targetApp?.name?.trim() || 'Strange Creation';
  const isExternalApp = Boolean(targetApp?.isExternal && targetApp?.url);
  const externalUrl = targetApp?.url || '';

  const handleCopyUrl = async () => {
    const urlToCopy = externalUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-stone-800 bg-[#0d0e14] p-6 sm:p-7 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
              Strange Creation · PWA App Installer
            </p>
            <h2 id="pwa-install-guide-title" className="mt-1 text-xl font-serif font-bold tracking-wide text-white">
              Install {appName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-white cursor-pointer"
            aria-label="Close installation guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-stone-300">
          {/* Direct Open / One-Click Install Bar */}
          {isExternalApp ? (
            <div className="rounded-lg border border-sky-800/50 bg-sky-950/20 p-4 space-y-3">
              <div className="text-xs text-stone-200 leading-relaxed">
                Open <strong className="text-white">{appName}</strong> directly in Chrome, Edge, or Safari and tap{' '}
                <strong className="text-white">Install app</strong> / <strong className="text-white">Add to Home Screen</strong> to install it on your device.
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-slate-950 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Open {appName}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="px-3.5 py-2 rounded-lg border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Link Copied' : 'Copy App Link'}</span>
                </button>
              </div>
            </div>
          ) : (
            canPromptInstall &&
            onTriggerNativeInstall && (
              <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-emerald-100">
                  Browser quick-install is ready for <strong className="text-white">{appName}</strong>.
                </div>
                <button
                  type="button"
                  onClick={onTriggerNativeInstall}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install Now</span>
                </button>
              </div>
            )
          )}

          {isIOS ? (
            <div className="rounded-lg border border-stone-800 bg-stone-950/80 p-4 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Smartphone className="w-4 h-4 text-sky-400" />
                <span>iPhone &amp; iPad (Safari)</span>
              </div>
              <ol className="space-y-2.5 text-xs sm:text-sm text-stone-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-sky-400 font-bold">01.</span>
                  <span>
                    Tap the <strong className="text-white inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline text-sky-400" /> Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-sky-400 font-bold">02.</span>
                  <span>
                    Scroll down the share sheet and tap <strong className="text-white inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline text-sky-400" /> Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-sky-400 font-bold">03.</span>
                  <span>
                    Tap <strong className="text-white">Add</strong> in the upper right to launch <strong className="text-white">{appName}</strong> fullscreen from your home screen.
                  </span>
                </li>
              </ol>
            </div>
          ) : (
            <>
              <div className="rounded-lg border border-stone-800 bg-stone-950/80 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  <span>Android (Chrome, Edge, Brave, Samsung Internet)</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  Open in <strong className="text-white">Google Chrome</strong>, tap the{' '}
                  <strong className="text-white inline-flex items-center gap-0.5"><MoreVertical className="w-3.5 h-3.5 inline text-sky-400" /> Menu</strong> icon, and select{' '}
                  <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong>.
                </p>
              </div>

              <div className="rounded-lg border border-stone-800 bg-stone-950/80 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Monitor className="w-4 h-4 text-sky-400" />
                  <span>Windows / macOS / Linux Desktop</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  In Chrome or Microsoft Edge, click the <strong className="text-white">Install</strong> icon in the address bar, or open the browser menu and select{' '}
                  <strong className="text-white">Install {appName}</strong>.
                </p>
              </div>
            </>
          )}

          <div className="flex items-start gap-3 rounded-lg border border-emerald-900/40 bg-emerald-950/15 p-3.5 text-xs text-stone-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Delivered safely over HTTPS from Strange Creation as a standard Progressive Web App — no APK downloads, no third-party stores, and no extra device permissions required.
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-stone-100 hover:bg-white text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
