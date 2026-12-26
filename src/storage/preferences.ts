/** Small settings, kept in localStorage. Never throws: a blocked store means defaults. */
import type { InterpretationStyle, TarotDeckId } from '../core/types.js';

export interface Preferences {
  style: InterpretationStyle;
  reversalsEnabled: boolean;
  tarotDeck: TarotDeckId;
  skipAnimations: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  style: 'detailed',
  reversalsEnabled: true,
  tarotDeck: 'rws',
  skipAnimations: false,
};

export const PREFERENCES_KEY = 'arcana:preferences';

const STYLES: readonly string[] = ['concise', 'detailed', 'reflective', 'practical', 'traditional'];

function clean(value: unknown): Partial<Preferences> {
  if (typeof value !== 'object' || value === null) return {};
  const v = value as Record<string, unknown>;
  const out: Partial<Preferences> = {};
  if (typeof v.style === 'string' && STYLES.includes(v.style)) {
    out.style = v.style as InterpretationStyle;
  }
  if (typeof v.reversalsEnabled === 'boolean') out.reversalsEnabled = v.reversalsEnabled;
  if (v.tarotDeck === 'rws' || v.tarotDeck === 'marseille') out.tarotDeck = v.tarotDeck;
  if (typeof v.skipAnimations === 'boolean') out.skipAnimations = v.skipAnimations;
  return out;
}

export function getPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    return { ...DEFAULT_PREFERENCES, ...clean(raw ? JSON.parse(raw) : null) };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function setPreferences(patch: Partial<Preferences>): Preferences {
  const next = { ...getPreferences(), ...clean(patch) };
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
  } catch {
    // Blocked or full: the choice simply lasts for this page view.
  }
  return next;
}

export function resetPreferences(): void {
  try {
    localStorage.removeItem(PREFERENCES_KEY);
  } catch {
    // Nothing was stored if the store is blocked.
  }
}
