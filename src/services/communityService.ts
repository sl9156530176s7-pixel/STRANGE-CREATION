import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  dateLabel: string;
  badge: string;
  linkUrl: string;
}

export interface AnnouncementsConfig {
  items: AnnouncementItem[];
  updatedAtMs: number;
}

export interface NewsletterSubscriberRecord {
  id: string;
  appId: string;
  email: string;
  createdAtMs: number;
}

export interface ContactMessageRecord {
  id: string;
  appId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAtMs: number;
}

const ANNOUNCEMENTS_LOCAL_KEY = 'strange_creation_announcements_v1';
const CONFIG_COLLECTION = 'siteConfig';
const ANNOUNCEMENTS_DOC_ID = 'announcements';
const NEWSLETTER_COLLECTION = 'newsletterSubscribers';
const CONTACT_COLLECTION = 'contactMessages';
const COMMUNITY_APP_ID = 'strange-creation';

export const DEFAULT_ANNOUNCEMENTS_CONFIG: AnnouncementsConfig = {
  items: [],
  updatedAtMs: 0,
};

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return Date.now();
}

function isSafeLink(raw: string): boolean {
  const t = raw.trim();
  if (!t) return true;
  return /^(https?:\/\/|\/|#).+/i.test(t);
}

function sanitizeAnnouncements(raw: unknown): AnnouncementItem[] {
  if (!Array.isArray(raw)) return [];
  const list: AnnouncementItem[] = [];
  for (let i = 0; i < Math.min(raw.length, 8); i++) {
    const row = raw[i];
    if (!row || typeof row !== 'object') continue;
    const rec = row as Record<string, unknown>;
    const title = typeof rec.title === 'string' ? rec.title.trim().slice(0, 100) : '';
    const body = typeof rec.body === 'string' ? rec.body.trim().slice(0, 300) : '';
    if (!title || !body) continue;
    const linkUrl = typeof rec.linkUrl === 'string' ? rec.linkUrl.trim().slice(0, 400) : '';
    list.push({
      id: (typeof rec.id === 'string' ? rec.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '') || `ann_${i + 1}`,
      title,
      body,
      dateLabel: typeof rec.dateLabel === 'string' ? rec.dateLabel.trim().slice(0, 40) : '',
      badge: typeof rec.badge === 'string' ? rec.badge.trim().slice(0, 32) : 'Announcement',
      linkUrl: isSafeLink(linkUrl) ? linkUrl : '',
    });
  }
  return list;
}

export function loadCachedAnnouncementsConfig(): AnnouncementsConfig {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_LOCAL_KEY);
    if (!raw) return DEFAULT_ANNOUNCEMENTS_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AnnouncementsConfig>;
    return {
      items: sanitizeAnnouncements(parsed.items),
      updatedAtMs: typeof parsed.updatedAtMs === 'number' ? parsed.updatedAtMs : 0,
    };
  } catch {
    return DEFAULT_ANNOUNCEMENTS_CONFIG;
  }
}

function cacheAnnouncementsLocally(cfg: AnnouncementsConfig): void {
  try {
    localStorage.setItem(ANNOUNCEMENTS_LOCAL_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

export function subscribeAnnouncementsConfig(
  onData: (cfg: AnnouncementsConfig) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `${CONFIG_COLLECTION}/${ANNOUNCEMENTS_DOC_ID}`;
  const ref = doc(db, CONFIG_COLLECTION, ANNOUNCEMENTS_DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(loadCachedAnnouncementsConfig());
        return;
      }
      const data = snap.data();
      const next: AnnouncementsConfig = {
        items: sanitizeAnnouncements(data.items),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
      cacheAnnouncementsLocally(next);
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError) onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveAnnouncementsConfig(itemsInput: AnnouncementItem[]): Promise<AnnouncementsConfig> {
  if (itemsInput.length > 8) {
    throw new Error('Up to 8 announcements can be published at once.');
  }
  const items: AnnouncementItem[] = [];
  for (let i = 0; i < itemsInput.length; i++) {
    const row = itemsInput[i];
    const title = row.title.trim().slice(0, 100);
    const body = row.body.trim().slice(0, 300);
    const linkUrl = row.linkUrl.trim().slice(0, 400);
    if (!title || !body) {
      throw new Error(`Announcement #${i + 1} needs both a title and message.`);
    }
    if (!isSafeLink(linkUrl)) {
      throw new Error(`Link URL for "${title}" must start with https://, http://, /, or #`);
    }
    items.push({
      id: (row.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') || `ann_${i + 1}`).slice(0, 40),
      title,
      body,
      dateLabel: row.dateLabel.trim().slice(0, 40),
      badge: (row.badge.trim() || 'Update').slice(0, 32),
      linkUrl,
    });
  }

  const localResult: AnnouncementsConfig = {
    items,
    updatedAtMs: Date.now(),
  };
  cacheAnnouncementsLocally(localResult);

  const path = `${CONFIG_COLLECTION}/${ANNOUNCEMENTS_DOC_ID}`;
  try {
    await setDoc(doc(db, CONFIG_COLLECTION, ANNOUNCEMENTS_DOC_ID), {
      items,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return localResult;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeNewsletterEmail(rawEmail: string): Promise<void> {
  const email = rawEmail.trim().toLowerCase().slice(0, 120);
  if (!email || email.length < 5 || !EMAIL_PATTERN.test(email)) {
    throw new Error('Enter a valid email address to subscribe.');
  }

  const docId = `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${NEWSLETTER_COLLECTION}/${docId}`;
  try {
    await setDoc(doc(db, NEWSLETTER_COLLECTION, docId), {
      appId: COMMUNITY_APP_ID,
      email,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const name = input.name.trim().slice(0, 80);
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const subject = input.subject.trim().slice(0, 120);
  const message = input.message.trim().slice(0, 1000);

  if (!name) throw new Error('Enter your name.');
  if (!email || email.length < 5 || !EMAIL_PATTERN.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (!subject) throw new Error('Enter a subject.');
  if (message.length < 2) throw new Error('Enter your message.');

  const docId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${CONTACT_COLLECTION}/${docId}`;
  try {
    await setDoc(doc(db, CONTACT_COLLECTION, docId), {
      appId: COMMUNITY_APP_ID,
      name,
      email,
      subject,
      message,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeOwnerNewsletterSubscribers(
  onData: (rows: NewsletterSubscriberRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, NEWSLETTER_COLLECTION),
    where('appId', '==', COMMUNITY_APP_ID),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: NewsletterSubscriberRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            appId: String(data.appId ?? COMMUNITY_APP_ID),
            email: String(data.email ?? ''),
            createdAtMs: timestampToMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, NEWSLETTER_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeOwnerContactMessages(
  onData: (rows: ContactMessageRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, CONTACT_COLLECTION),
    where('appId', '==', COMMUNITY_APP_ID),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: ContactMessageRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            appId: String(data.appId ?? COMMUNITY_APP_ID),
            name: String(data.name ?? ''),
            email: String(data.email ?? ''),
            subject: String(data.subject ?? ''),
            message: String(data.message ?? ''),
            createdAtMs: timestampToMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, CONTACT_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function deleteCommunityDoc(
  col: 'newsletterSubscribers' | 'contactMessages',
  docId: string
): Promise<void> {
  const path = `${col}/${docId}`;
  try {
    await deleteDoc(doc(db, col, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
