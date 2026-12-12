import React from 'react';
import { X, FileText } from 'lucide-react';

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-heading"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#090D18] p-6 sm:p-8 text-slate-200 max-h-[88vh] overflow-y-auto shadow-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-sky-400" />
            <div>
              <p className="text-xs font-mono text-sky-400">Official Studio Policies</p>
              <h2 id="terms-modal-heading" className="text-xl font-display font-bold text-white mt-0.5">
                Terms &amp; Conditions — STRANGE CREATION
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close Terms and Conditions"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p>
            <strong className="text-white">1. Acceptance of Terms:</strong> By accessing STRANGE CREATION – DIGITAL UNIVERSE or any officially published project including <em>THE CURSE OF KALAPUR</em> and <em>STRANGE 11 AI</em>, you agree to use our software lawfully and responsibly.
          </p>
          <p>
            <strong className="text-white">2. Intellectual Property:</strong> All brand names, artwork, source code, 3D assets, audio, and published projects under STRANGE CREATION are created and owned by founder Soham Dnyaneshwar Lokhande unless stated otherwise.
          </p>
          <p>
            <strong className="text-white">3. Progressive Web Applications &amp; Safety:</strong> All official Strange Creation projects are delivered directly over HTTPS and Progressive Web App standards without unauthorized third-party executable files.
          </p>
          <p>
            <strong className="text-white">4. Service Availability:</strong> Published applications, features, and announcements may be updated over time through our release system to improve performance, compatibility, and security.
          </p>
          <p>
            <strong className="text-white">5. Contact:</strong> Inquiries regarding licensing, feedback, or support can be sent directly through the official Contact section on this website or via our GitHub issues tracker.
          </p>
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>© 2026 STRANGE CREATION · Soham Dnyaneshwar Lokhande</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
