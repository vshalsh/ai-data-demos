import crypto from 'crypto';

// Ephemeral in-memory store for uploaded demo documents (single-instance).
// Documents expire after 1 hour; lost on restart — fine for a demo.
export interface StoredDoc {
  name: string;
  mimeType?: string;
  base64?: string; // binary docs (PDF/image)
  text?: string; // text-based docs
  expiresAt: number;
}

const store = new Map<string, StoredDoc>();
const TTL_MS = 60 * 60 * 1000;

export function putDoc(doc: Omit<StoredDoc, 'expiresAt'>): string {
  const id = crypto.randomBytes(12).toString('hex');
  store.set(id, { ...doc, expiresAt: Date.now() + TTL_MS });
  return id;
}

export function getDoc(id: string): StoredDoc | null {
  const doc = store.get(id);
  if (!doc) return null;
  if (Date.now() > doc.expiresAt) { store.delete(id); return null; }
  return doc;
}

if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of store) if (now > v.expiresAt) store.delete(k);
  }, 10 * 60_000).unref?.();
}
