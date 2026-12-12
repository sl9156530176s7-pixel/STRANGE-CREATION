import React from 'react';
import {
  X,
  ExternalLink,
  Play,
  Download,
  CheckCircle2,
  User,
  Building2,
  Layers,
  Smartphone,
  Monitor,
  FileDown,
} from 'lucide-react';
import {
  StudioAppItem,
  formatCategoryLabel,
  formatStatusLabel,
} from '../services/studioCatalogService';
import { DownloadOptionKey } from './PWAInstallModal';

interface ProjectDetailsModalProps {
  project: StudioAppItem | null;
  coverSrc: string;
  screenshots?: string[];
  onClose: () => void;
  onPlayKalapur: () => void;
  hasSave: boolean;
  onContinueKalapur: () => void;
  onInstallPwa: (app: StudioAppItem, preferredOption?: DownloadOptionKey) => void;
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  coverSrc,
  screenshots = [],
  onClose,
  onPlayKalapur,
  hasSave,
  onContinueKalapur,
  onInstallPwa,
}) => {
  if (!project) return null;

  const isKalapur = project.appUrl === '#play-kalapur';
  const statusLabel = formatStatusLabel(project.status);
  const categoryLabel = formatCategoryLabel(project.category, project.categoryLabel);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-details-title"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#090D18] text-slate-100 max-h-[90vh] overflow-y-auto shadow-[0_24px_90px_rgba(14,165,233,0.18)]">
        {/* Top Cover Header */}
        <div className="relative aspect-video bg-black overflow-hidden border-b border-white/10">
          <img
            src={coverSrc}
            alt={`${project.name} Showcase Artwork`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090D18] via-[#090D18]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2.5 rounded-xl bg-black/75 hover:bg-black text-slate-200 border border-white/15 cursor-pointer"
            aria-label="Close project details"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-sky-400">
                <span>{categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 font-semibold">{statusLabel}</span>
              </div>
              <h2
                id="project-details-title"
                className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-white"
              >
                {project.name}
              </h2>
              {project.tagline && (
                <p className="text-sm text-slate-300">{project.tagline}</p>
              )}
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Metadata Strip */}
          <div className="grid sm:grid-cols-3 gap-4 border-y border-white/10 py-4 text-xs">
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-slate-400">Developer / Publisher</div>
                <div className="font-semibold text-white mt-0.5">{project.developer || 'STRANGE CREATION'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-slate-400">Founder</div>
                <div className="font-semibold text-white mt-0.5">
                  {project.founder || 'Soham Dnyaneshwar Lokhande'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Smartphone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-slate-400">Platforms</div>
                <div className="font-semibold text-white mt-0.5">{project.platformLabel}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>Overview</span>
            </h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Features */}
          {project.features.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">Key Highlights &amp; Features</h3>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Optional Screenshots Gallery */}
          {screenshots.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-display font-semibold text-white">Previews &amp; Screenshots</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {screenshots.map((src, idx) => (
                  <div
                    key={src}
                    className="aspect-video rounded-xl overflow-hidden border border-white/10 bg-black"
                  >
                    <img
                      src={src}
                      alt={`${project.name} Screenshot ${idx + 1}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4 Download Options for External Apps like STRANGE 11 AI */}
          {!isKalapur && (
            <div className="rounded-xl border border-white/10 bg-[#050814] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-sky-400">
                <span>4 Download &amp; Install Options</span>
                <span className="text-slate-400">Android · iOS · PC · Launcher</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => onInstallPwa(project, 'android')}
                  className="px-3 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-sky-500/15 hover:border-sky-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>Android PWA</span>
                </button>
                <button
                  type="button"
                  onClick={() => onInstallPwa(project, 'ios')}
                  className="px-3 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-violet-500/15 hover:border-violet-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Smartphone className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                  <span>iPhone / iOS</span>
                </button>
                <button
                  type="button"
                  onClick={() => onInstallPwa(project, 'desktop')}
                  className="px-3 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-sky-500/15 hover:border-sky-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Monitor className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>Windows / PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => onInstallPwa(project, 'launcher')}
                  className="px-3 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-emerald-500/15 hover:border-emerald-400/40 text-xs font-medium text-slate-200 hover:text-white cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Launcher (.html)</span>
                </button>
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {isKalapur ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (hasSave) onContinueKalapur();
                    else onPlayKalapur();
                  }}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs sm:text-sm font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 transition-all whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{hasSave ? 'Continue / Play Now' : 'Visit / Play Now'}</span>
                </button>
              ) : (
                <a
                  href={project.appUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-all whitespace-nowrap"
                >
                  <span>Visit Website / Open App</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              <button
                type="button"
                onClick={() => onInstallPwa(project)}
                className="px-5 py-3 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-slate-100 text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-sky-400" />
                <span>Install PWA</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
