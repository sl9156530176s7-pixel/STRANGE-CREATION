import React, { useEffect, useRef } from 'react';
import {
  ensureAdSenseScriptLoaded,
  isValidAdSlotId,
  isValidPublisherId,
} from '../services/monetizationService';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdSenseBannerProps {
  adsEnabled: boolean;
  publisherId: string;
  slotId: string;
  isOnline: boolean;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  adsEnabled,
  publisherId,
  slotId,
  isOnline,
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedKeyRef = useRef<string>('');

  const canRender =
    adsEnabled && isOnline && isValidPublisherId(publisherId) && isValidAdSlotId(slotId);

  useEffect(() => {
    if (!canRender) return;
    ensureAdSenseScriptLoaded(publisherId);

    const mountKey = `${publisherId}:${slotId}`;
    if (pushedKeyRef.current === mountKey) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedKeyRef.current = mountKey;
    } catch {
      // Ignore AdSense ad-blocker or duplicate slot push rejections cleanly
    }
  }, [canRender, publisherId, slotId]);

  if (!canRender) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored Advertisement"
      className="border-b border-stone-900 bg-[#070911] py-6 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto space-y-2 text-center">
        <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-stone-500">
          Advertisement
        </div>
        <div className="rounded-xl border border-stone-800/80 bg-stone-950/70 p-2 sm:p-3 overflow-hidden min-h-[100px] flex items-center justify-center">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: '90px' }}
            data-ad-client={publisherId}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      </div>
    </aside>
  );
};
