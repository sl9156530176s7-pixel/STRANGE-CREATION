import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';

interface NotFoundViewProps {
  onReturnHome: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onReturnHome }) => {
  return (
    <div className="min-h-screen w-full bg-[#05070E] text-slate-100 flex items-center justify-center px-4">
      <div className="max-w-lg w-full rounded-2xl border border-white/15 bg-[#090D18]/90 backdrop-blur-xl p-8 sm:p-10 text-center space-y-6 shadow-[0_24px_80px_rgba(56,189,248,0.12)]">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono text-sky-400 uppercase tracking-widest">404 · Page Not Found</p>
          <h1 className="text-3xl font-display font-extrabold text-white">
            Lost Inside the Digital Universe
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            The route you requested does not exist on STRANGE CREATION. Return to the homepage to explore our officially published projects.
          </p>
        </div>
        <button
          type="button"
          onClick={onReturnHome}
          className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Strange Creation</span>
        </button>
      </div>
    </div>
  );
};
