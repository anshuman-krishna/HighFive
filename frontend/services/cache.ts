const PREFIX = "highfive:cache:v1:";
const QUEUE_KEY = "highfive:queue:v1";

// bump when a cached payload shape changes
const ENTRY_VERSION = 1;

const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

type Entry<T> = { data: T; at: number; v: number };

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function safeGet(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
  }
}

function safeRemove(key: string) {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
  }
}

export function cacheRead<T>(key: string): { data: T; ageMs: number } | null {
  const raw = safeGet(PREFIX + key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Entry<T>;
    if (!parsed || typeof parsed.at !== "number") return null;
    const ageMs = Date.now() - parsed.at;
    if (parsed.v !== ENTRY_VERSION || ageMs > MAX_AGE_MS) {
      safeRemove(PREFIX + key);
      return null;
    }
    return { data: parsed.data, ageMs };
  } catch {
    return null;
  }
}

export function cacheWrite<T>(key: string, data: T) {
  const entry: Entry<T> = { data, at: Date.now(), v: ENTRY_VERSION };
  safeSet(PREFIX + key, JSON.stringify(entry));
}

export function cacheClear(key: string) {
  safeRemove(PREFIX + key);
}

export type QueuedProgress = {
  id: string;
  payload: unknown;
  enqueuedAt: number;
  attempts: number;
};

type QueueListener = () => void;
const _queueListeners = new Set<QueueListener>();

export function subscribeToQueue(listener: QueueListener): () => void {
  _queueListeners.add(listener);
  return () => {
    _queueListeners.delete(listener);
  };
}

function _notifyQueue(): void {
  for (const fn of _queueListeners) fn();
}

export function queueRead(): QueuedProgress[] {
  const raw = safeGet(QUEUE_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw) as QueuedProgress[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function queueAppend(payload: unknown): QueuedProgress {
  const entry: QueuedProgress = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    payload,
    enqueuedAt: Date.now(),
    attempts: 0,
  };
  const next = [...queueRead(), entry].slice(-200);
  safeSet(QUEUE_KEY, JSON.stringify(next));
  _notifyQueue();
  return entry;
}

export function queueRemove(id: string) {
  const next = queueRead().filter((e) => e.id !== id);
  safeSet(QUEUE_KEY, JSON.stringify(next));
  _notifyQueue();
}

export function queueTouch(id: string) {
  const next = queueRead().map((e) =>
    e.id === id ? { ...e, attempts: e.attempts + 1 } : e,
  );
  safeSet(QUEUE_KEY, JSON.stringify(next));
}

export function queueLength(): number {
  return queueRead().length;
}
