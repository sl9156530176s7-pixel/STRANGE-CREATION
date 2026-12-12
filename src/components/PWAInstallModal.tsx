import React, { useState, useEffect } from 'react';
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
  FileDown,
} from 'lucide-react';

export type DownloadOptionKey = 'android' | 'ios' | 'desktop' | 'launcher';

export interface PWAInstallTargetApp {
  name: string;
  url?: string;
  isExternal?: boolean;
  preferredOption?: DownloadOptionKey;
}

interface PWAInstallModalProps {
  open: boolean;
  isIOS: boolean;
  canPromptInstall?: boolean;
  onTriggerNativeInstall?: () => void;
  targetApp?: PWAInstallTargetApp | null;
  onClose: () => void;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadWebLauncherFile(appName: string, rawUrl: string): boolean {
  const cleanUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(cleanUrl)) return false;

  const safeTitle = escapeHtmlAttr(appName.trim() || 'STRANGE CREATION App');
  const safeHref = escapeHtmlAttr(cleanUrl);
  const safeJsUrl = JSON.stringify(cleanUrl);
  const slug = (appName.trim() || 'strange-creation-app')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeTitle} — Official Web Launcher</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#05070e;color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif;padding:24px;text-align:center}
    .card{max-width:440px;width:100%;padding:32px;border-radius:18px;background:#0a1022;border:1px solid rgba(56,189,248,.3)}
    h1{margin:0 0 8px;font-size:22px}
    p{margin:0 0 22px;font-size:14px;color:#94a3b8;line-height:1.5}
    a{display:inline-block;padding:12px 24px;border-radius:12px;background:linear-gradient(90deg,#0ea5e9,#6366f1);color:#fff;font-weight:700;text-decoration:none}
  </style>
</head>
<body>
  <div class="card">
    <h1>${safeTitle}</h1>
    <p>Official STRANGE CREATION Launcher. Redirecting you to the live application...</p>
    <a href="${safeHref}">Launch ${safeTitle}</a>
  </div>
  <script>window.location.replace(${safeJsUrl});</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = `${slug || 'strange-creation'}-launcher.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);
  return true;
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
  const [launcherDownloaded, setLauncherDownloaded] = useState(false);
  const [selectedOption, setSelectedOption] = useState<DownloadOptionKey>(() =>
    targetApp?.preferredOption ?? (isIOS ? 'ios' : 'android')
  );

  useEffect(() => {
    if (!open) return;
    setCopiedUrl(false);
    setLauncherDownloaded(false);
    setSelectedOption(targetApp?.preferredOption ?? (isIOS ? 'ios' : 'android'));
  }, [open, targetApp?.preferredOption, targetApp?.name, isIOS]);

  if (!open) return null;

  const appName = targetApp?.name?.trim() || 'Strange Creation';
  const isExternalApp = Boolean(targetApp?.isExternal && targetApp?.url);
  const externalUrl = targetApp?.url || '';
  const targetUrlForLauncher = externalUrl || (typeof window !== 'undefined' ? window.location.href : '');

  const handleCopyUrl = async () => {
    const urlToCopy = targetUrlForLauncher;
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadLauncher = () => {
    const ok = downloadWebLauncherFile(appName, targetUrlForLauncher);
    if (ok) {
      setLauncherDownloaded(true);
      window.setTimeout(() => setLauncherDownloaded(false), 3000);
    }
  };

  const downloadTabs: Array<{ id: DownloadOptionKey; label: string; sub: string }> = [
    { id: 'android', label: '1. Android App', sub: 'Chrome / Edge PWA' },
    { id: 'ios', label: '2. iPhone & iPad', sub: 'Safari Home Screen' },
    { id: 'desktop', label: '3. Windows / PC', sub: 'Desktop App' },
    { id: 'launcher', label: '4. Web Launcher', sub: '.HTML Shortcut File' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#090D18] p-6 sm:p-7 shadow-[0_24px_90px_rgba(56,189,248,0.18)] text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
              STRANGE CREATION · 4 Download &amp; Install Options
            </p>
            <h2 id="pwa-install-guide-title" className="mt-1 text-xl font-display font-bold tracking-tight text-white">
              Download {appName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close download options"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-slate-300">
          {/* Quick Direct Launch / Native Install Banner */}
          {isExternalApp ? (
            <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-200 max-w-xs leading-relaxed">
                Launch <strong className="text-white">{appName}</strong> directly in your browser or choose any of the 4 download options below.
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all"
                >
                  <span>Open {appName}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#050814] hover:bg-white/10 text-slate-200 text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          ) : (
            canPromptInstall &&
            onTriggerNativeInstall && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-emerald-100">
                  Browser one-tap install is ready for <strong className="text-white">{appName}</strong>.
                </div>
                <button
                  type="button"
                  onClick={onTriggerNativeInstall}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install Now</span>
                </button>
              </div>
            )
          )}

          {/* 4-Option Selector Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {downloadTabs.map((tab) => {
              const active = selectedOption === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedOption(tab.id)}
                  className={`text-left rounded-xl border px-3.5 py-2.5 transition-all cursor-pointer ${
                    active
                      ? 'border-sky-400 bg-sky-500/15 text-white shadow-[0_0_20px_rgba(56,189,248,0.18)]'
                      : 'border-white/10 bg-[#050814] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-display font-bold">{tab.label}</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">{tab.sub}</div>
                </button>
              );
            })}
          </div>

          {/* Active Download Option Panel */}
          {selectedOption === 'android' && (
            <div className="rounded-xl border border-white/10 bg-[#050814] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display font-bold text-white">
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  <span>Option 1 · Android App (Chrome / Edge / Brave)</span>
                </div>
              </div>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-sky-400 font-mono">01.</strong> Open{' '}
                  <strong className="text-white">{appName}</strong> in Google Chrome on Android.
                </li>
                <li>
                  <strong className="text-sky-400 font-mono">02.</strong> Tap the{' '}
                  <strong className="text-white inline-flex items-center gap-0.5">
                    <MoreVertical className="w-3.5 h-3.5 inline text-sky-400" /> Menu
                  </strong>{' '}
                  button at the top-right corner.
                </li>
                <li>
                  <strong className="text-sky-400 font-mono">03.</strong> Tap <strong className="text-white">Install app</strong> or{' '}
                  <strong className="text-white">Add to Home screen</strong> to install it cleanly.
                </li>
              </ol>
              {isExternalApp && (
                <div className="pt-1">
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-colors"
                  >
                    <span>Open {appName} for Android</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {selectedOption === 'ios' && (
            <div className="rounded-xl border border-white/10 bg-[#050814] p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-white">
                <Smartphone className="w-4 h-4 text-violet-400" />
                <span>Option 2 · iPhone &amp; iPad (Safari App Install)</span>
              </div>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-violet-400 font-mono">01.</strong> Open{' '}
                  <strong className="text-white">{appName}</strong> inside <strong className="text-white">Safari</strong>.
                </li>
                <li>
                  <strong className="text-violet-400 font-mono">02.</strong> Tap the{' '}
                  <strong className="text-white inline-flex items-center gap-1">
                    <Share className="w-3.5 h-3.5 inline text-sky-400" /> Share
                  </strong>{' '}
                  button on the Safari toolbar.
                </li>
                <li>
                  <strong className="text-violet-400 font-mono">03.</strong> Scroll down and select{' '}
                  <strong className="text-white inline-flex items-center gap-1">
                    <PlusSquare className="w-3.5 h-3.5 inline text-sky-400" /> Add to Home Screen
                  </strong>{' '}
                  then tap <strong className="text-white">Add</strong>.
                </li>
              </ol>
              {isExternalApp && (
                <div className="pt-1">
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-xs font-bold transition-colors"
                  >
                    <span>Open {appName} in Safari</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {selectedOption === 'desktop' && (
            <div className="rounded-xl border border-white/10 bg-[#050814] p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-white">
                <Monitor className="w-4 h-4 text-sky-400" />
                <span>Option 3 · Windows / macOS / Linux Desktop</span>
              </div>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-sky-400 font-mono">01.</strong> Launch{' '}
                  <strong className="text-white">{appName}</strong> in Google Chrome or Microsoft Edge.
                </li>
                <li>
                  <strong className="text-sky-400 font-mono">02.</strong> Click the{' '}
                  <strong className="text-white">Install</strong> icon on the right side of the address bar.
                </li>
                <li>
                  <strong className="text-sky-400 font-mono">03.</strong> Confirm <strong className="text-white">Install</strong> to pin it to your desktop &amp; Start Menu / Dock.
                </li>
              </ol>
              {isExternalApp && (
                <div className="pt-1">
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-colors"
                  >
                    <span>Open {appName} for Desktop</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {selectedOption === 'launcher' && (
            <div className="rounded-xl border border-white/10 bg-[#050814] p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-white">
                <FileDown className="w-4 h-4 text-emerald-400" />
                <span>Option 4 · Portable Web Launcher File (.html)</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Download a lightweight HTML shortcut file directly to your device. Double-click or open the downloaded file anytime to launch <strong className="text-white">{appName}</strong> instantly.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadLauncher}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {launcherDownloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                  <span>
                    {launcherDownloaded ? 'Launcher Downloaded!' : `Download ${appName} Launcher (.html)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'URL Copied' : 'Copy Direct URL'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Delivered safely over HTTPS from STRANGE CREATION — zero unverified third-party APKs and zero extra device permissions required.
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
