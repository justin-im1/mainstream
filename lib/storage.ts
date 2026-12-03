"use client";

/**
 * localStorage that never throws. Some browsers (Safari with cookies blocked, some in-app
 * browsers) throw on any access, and a full disk throws on write. When that happens we keep
 * values in memory for this visit instead of crashing the page.
 */
const memory = new Map<string, string>();

function store(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    const s = window.localStorage;
    s.getItem("ms:probe"); // throws if blocked
    return s;
  } catch {
    return null;
  }
}

export function getItem(key: string): string | null {
  const s = store();
  if (s) {
    try {
      return s.getItem(key);
    } catch {
      /* fall through */
    }
  }
  return memory.get(key) ?? null;
}

export function setItem(key: string, value: string) {
  memory.set(key, value);
  try {
    store()?.setItem(key, value);
  } catch {
    /* quota or blocked: the in-memory copy keeps this visit working */
  }
}

export function removeItem(key: string) {
  memory.delete(key);
  try {
    store()?.removeItem(key);
  } catch {
    /* ignore */
  }
}
