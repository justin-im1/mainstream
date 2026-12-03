"use client";

/**
 * True the first time a screen is seen in this visit (this tab), false after that.
 * Lets entrance animations play once, so coming back to a page doesn't replay them.
 */
export function firstTime(key: string): boolean {
  try {
    const k = `ms:seen:${key}`;
    if (sessionStorage.getItem(k)) return false;
    sessionStorage.setItem(k, "1");
    return true;
  } catch {
    return true;
  }
}
