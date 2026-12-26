/** One tarot card per local date: found if already saved, drawn and saved if not. */
import { createSeed, rngFromSeed } from '../../core/random.js';
import type { ReadingSession, TarotResult } from '../../core/types.js';
import { loadEngineFor } from '../../registry.js';
import { offeredDeckIds } from '../../systems/tarot/art.js';
import { addDailyEntry, getDailyEntry } from '../../storage/entries.js';
import { toStorageError } from '../../storage/errors.js';
import { getPreferences } from '../../storage/preferences.js';
import { builtInSpread } from '../../systems/tarot/spreads.js';
import type { TarotOptions } from '../../systems/tarot/engine.js';

export interface DailyDraw {
  date: string;
  result: TarotResult;
  seed: string;
  method: string;
  /** Set when the card could not be saved. */
  unsaved?: string;
}

const fromEntry = (date: string, e: ReadingSession): DailyDraw => ({
  date,
  result: e.result as TarotResult,
  seed: e.seed,
  method: e.method,
});

/** Draws that storage refused, so the card at least holds for this visit. */
const unsaved = new Map<string, DailyDraw>();

export async function findDraw(date: string): Promise<DailyDraw | undefined> {
  const held = unsaved.get(date);
  if (held) return held;
  const entry = await getDailyEntry(date, 'tarot');
  return entry && fromEntry(date, entry);
}

export async function drawFor(date: string): Promise<DailyDraw> {
  try {
    const found = await findDraw(date);
    if (found) return found;
  } catch {
    // Saving below reports the storage problem.
  }
  const engine = await loadEngineFor('tarot');
  const { tarotDeck, reversalsEnabled } = getPreferences();
  const deckId = offeredDeckIds().includes(tarotDeck) ? tarotDeck : 'rws';
  const options: TarotOptions = { deckId, spread: builtInSpread('single')!, reversalsEnabled };
  const seed = createSeed();
  const result = engine.generate(options, rngFromSeed(seed)) as TarotResult;
  const method = engine.summarise(result).method;
  try {
    const entry = await addDailyEntry({ kind: 'reading', systemId: 'tarot', method, result, seed, dailyDate: date });
    return fromEntry(date, entry);
  } catch (error) {
    const draw = { date, result, seed, method, unsaved: toStorageError(error).message };
    unsaved.set(date, draw);
    return draw;
  }
}
