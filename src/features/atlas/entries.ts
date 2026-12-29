/** Display names for the entries an Atlas page links to. */
import type { SystemId } from '../../core/types.js';
import { figureById } from '../../systems/geomancy/data.js';
import { getCard as lenormandCard } from '../../systems/lenormand/data.js';
import { hexagram } from '../../systems/iching/data.js';
import { runeById } from '../../systems/runes/data.js';
import { getCard as tarotCard } from '../../systems/tarot/data.js';

export function entryName(systemId: SystemId, entryId: string): string | undefined {
  switch (systemId) {
    case 'tarot':
      return tarotCard(entryId)?.name;
    case 'lenormand':
      return lenormandCard(Number(entryId))?.name;
    case 'runes': {
      const rune = runeById.get(entryId);
      return rune && `${rune.name.replace('*', '')} ${rune.glyph}`;
    }
    case 'geomancy':
      return figureById.get(entryId)?.name;
    case 'iching': {
      const n = Number(entryId);
      return Number.isInteger(n) && n >= 1 && n <= 64 ? `Hexagram ${n}, ${hexagram(n).english}` : undefined;
    }
    default:
      return undefined;
  }
}
