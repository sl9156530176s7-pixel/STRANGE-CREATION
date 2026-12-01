import { doc, onSnapshot, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';

export interface MonetizationConfig {
  adsEnabled: boolean;
  publisherId: string;
  landingBannerSlot: string;
  landingMidSlot: string;
  updatedAtMs: number;
}

export const DEFAULT_MONETIZATION_CONFIG: MonetizationConfig = {
  adsEnabled: false,
  publisherId: '',
  landingBannerSlot: '',
  landingMidSlot: '',
  updatedAtMs: 0,
};

export const PUBLISHER_ID_REGEX = /^ca-pub-[0-9]{10,20}$/;
export const AD_SLOT_REGEX = /^[0-9]{6,20}$/;

const CONFIG_COLLECTION = 'siteConfig';
const CONFIG_DOC_ID = 'monetization';

export function normalizePublisherId(raw: string): string {
  return raw.trim().toLowerCase().slice(0, 32);
}

export function normalizeAdSlotId(raw: string): string {
  return raw.trim().slice(0, 24);
}

export function isValidPublisherId(id: string): boolean {
  return PUBLISHER_ID_REGEX.test(id.trim());
}

export function isValidAdSlotId(slot: string): boolean {
  return AD_SLOT_REGEX.test(slot.trim());
}

export function buildAdsTxtContent(publisherId: string): string {
  const normalized = normalizePublisherId(publisherId);
  if (!isValidPublisherId(normalized)) {
    return 'google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0';
  }
  const pubPart = normalized.replace(/^ca-/, '');
  return `google.com, ${pubPart}, DIRECT, f08c47fec0942fa0`;
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return 0;
}

export function subscribeMonetizationConfig(
  onData: (config: MonetizationConfig) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `${CONFIG_COLLECTION}/${CONFIG_DOC_ID}`;
  const ref = doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_MONETIZATION_CONFIG);
        return;
      }
      const data = snap.data();
      onData({
        adsEnabled: Boolean(data.adsEnabled),
        publisherId: typeof data.publisherId === 'string' ? normalizePublisherId(data.publisherId) : '',
        landingBannerSlot:
          typeof data.landingBannerSlot === 'string' ? normalizeAdSlotId(data.landingBannerSlot) : '',
        landingMidSlot:
          typeof data.landingMidSlot === 'string' ? normalizeAdSlotId(data.landingMidSlot) : '',
        updatedAtMs: timestampToMs(data.updatedAt),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export interface SaveMonetizationInput {
  adsEnabled: boolean;
  publisherId: string;
  landingBannerSlot: string;
  landingMidSlot: string;
}

export async function saveMonetizationConfig(input: SaveMonetizationInput): Promise<void> {
  const publisherId = normalizePublisherId(input.publisherId);
  const landingBannerSlot = normalizeAdSlotId(input.landingBannerSlot);
  const landingMidSlot = normalizeAdSlotId(input.landingMidSlot);

  if (publisherId && !isValidPublisherId(publisherId)) {
    throw new Error('Publisher ID must look like ca-pub-1234567890123456.');
  }
  if (landingBannerSlot && !isValidAdSlotId(landingBannerSlot)) {
    throw new Error('Primary Ad Slot ID must be 6 to 20 digits (e.g. 1234567890).');
  }
  if (landingMidSlot && !isValidAdSlotId(landingMidSlot)) {
    throw new Error('Secondary Ad Slot ID must be 6 to 20 digits (e.g. 0987654321).');
  }
  if (input.adsEnabled && (!isValidPublisherId(publisherId) || !isValidAdSlotId(landingBannerSlot))) {
    throw new Error('Enter a valid Publisher ID and Primary Ad Slot ID before enabling live ads.');
  }

  const path = `${CONFIG_COLLECTION}/${CONFIG_DOC_ID}`;
  try {
    await setDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID), {
      adsEnabled: Boolean(input.adsEnabled),
      publisherId,
      landingBannerSlot,
      landingMidSlot,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

let injectedPublisherId: string | null = null;

export function ensureAdSenseScriptLoaded(publisherId: string): void {
  if (typeof document === 'undefined' || typeof navigator === 'undefined' || !navigator.onLine) return;
  const cleanId = normalizePublisherId(publisherId);
  if (!isValidPublisherId(cleanId)) return;
  if (injectedPublisherId === cleanId) return;

  const existing = document.querySelector<HTMLScriptElement>('script[data-kalapur-adsense="1"]');
  if (existing) {
    if (existing.dataset.publisher === cleanId) {
      injectedPublisherId = cleanId;
      return;
    }
    existing.remove();
  }

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cleanId)}`;
  script.dataset.kalapurAdsense = '1';
  script.dataset.publisher = cleanId;
  document.head.appendChild(script);
  injectedPublisherId = cleanId;
}
