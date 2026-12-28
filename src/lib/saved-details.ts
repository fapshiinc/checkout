/**
 * "Remember my details": the payer's name, email and mobile money number, kept
 * in this browser only (localStorage) so the next payment on pay.fapshi.com is
 * filled in. Nothing is sent anywhere; the payer can clear it. A payment still
 * needs the PIN on the payer's phone, so a saved number can't move money.
 * Each Fapshi site keeps its own copy (same key, different site).
 */
export type SavedDetails = {
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
};

const KEY = "fapshi:saved-details";
const VERSION = 1;
const FIELDS: (keyof SavedDetails)[] = ["clientName", "clientEmail", "clientPhone"];

function read(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as { v?: number; details?: Record<string, unknown> }) : null;
    return parsed?.v === VERSION && parsed.details && typeof parsed.details === "object" ? parsed.details : null;
  } catch {
    return null;
  }
}

export function loadSavedDetails(): SavedDetails | null {
  const stored = read();
  if (!stored) return null;
  const details: SavedDetails = {};
  for (const field of FIELDS) {
    const value = stored[field];
    if (typeof value === "string" && value.trim()) details[field] = value.slice(0, 300);
  }
  return Object.keys(details).length ? details : null;
}

/** Saves the given fields, keeping any other saved ones (e.g. the name when only the number changed). */
export function saveDetails(details: SavedDetails) {
  try {
    const merged: Record<string, unknown> = { ...(read() ?? {}) };
    for (const field of FIELDS) {
      const value = details[field]?.trim();
      if (value) merged[field] = value;
    }
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, details: merged, savedAt: Date.now() }));
  } catch {
    // Storage full or blocked (private mode): just don't remember.
  }
}

export function clearSavedDetails() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
