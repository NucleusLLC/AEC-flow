/**
 * DISMISS on the dashboard's permit alerts — the blinking revision reminders and
 * the PERMIT DEADLINES board.
 *
 * A dismissal is PERSONAL: it is stored on the signed-in user's own preferences
 * (User.preferences.permitAlertDismissals), so switching a light off for yourself
 * never hides it from a colleague or the Director. No SQL — the preferences blob
 * is free-form JSON.
 *
 * A dismissal is tied to ONE DATE. The key carries the due date, so when the
 * authority moves the deadline (or a new one is set) the alert comes back on its
 * own. Recording the revision / marking the deadline MET still switches it off
 * for everybody, exactly as before.
 *
 * PURE: no database, no session. The data layer (lib/data/permit-alert-dismissals.ts)
 * reads and writes the blob; this file decides what goes in it.
 */

/** The key on User.preferences that holds the list. */
export const DISMISSALS_PREF_KEY = "permitAlertDismissals";

/** Newest kept; older ones fall off (their dates are long past anyway). */
export const MAX_DISMISSALS = 200;

const KEY_RE = /^(rev|dl):[A-Za-z0-9_-]{1,64}:\d{4}-\d{2}-\d{2}$/;

/** A revision reminder: the permit file plus the revision date it asked for. */
export function revisionAlertKey(r: { permitId: string; dueAt: string }): string {
  return `rev:${r.permitId}:${r.dueAt.slice(0, 10)}`;
}

/** A PERMIT DEADLINES row: the deadline plus its due date. */
export function deadlineAlertKey(d: { id: string; dueDate: string }): string {
  return `dl:${d.id}:${d.dueDate.slice(0, 10)}`;
}

/** Is this a key we could have issued? Anything else is refused at the action. */
export function isAlertKey(s: unknown): s is string {
  return typeof s === "string" && KEY_RE.test(s);
}

function asRecord(prefs: unknown): Record<string, unknown> {
  return prefs && typeof prefs === "object" && !Array.isArray(prefs) ? { ...(prefs as Record<string, unknown>) } : {};
}

/** The dismissals saved on a preferences blob; anything malformed is ignored. */
export function readDismissals(prefs: unknown): string[] {
  const raw = asRecord(prefs)[DISMISSALS_PREF_KEY];
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(isAlertKey))].slice(-MAX_DISMISSALS);
}

/** The blob with `key` dismissed. Every other preference is kept untouched. */
export function withDismissal(prefs: unknown, key: string): Record<string, unknown> {
  const out = asRecord(prefs);
  const list = readDismissals(out).filter((k) => k !== key);
  if (isAlertKey(key)) list.push(key);
  out[DISMISSALS_PREF_KEY] = list.slice(-MAX_DISMISSALS);
  return out;
}

/** The blob with every dismissal removed — RESTORE brings the lights back. */
export function withoutDismissals(prefs: unknown): Record<string, unknown> {
  const out = asRecord(prefs);
  out[DISMISSALS_PREF_KEY] = [];
  return out;
}

/** Split alerts into the ones still shown and the ones this user dismissed. */
export function partitionDismissed<T>(
  items: readonly T[],
  keyOf: (item: T) => string,
  dismissed: readonly string[],
): { shown: T[]; hidden: T[] } {
  const set = new Set(dismissed);
  const shown: T[] = [];
  const hidden: T[] = [];
  for (const item of items) (set.has(keyOf(item)) ? hidden : shown).push(item);
  return { shown, hidden };
}
