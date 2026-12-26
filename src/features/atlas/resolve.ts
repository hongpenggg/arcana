/**
 * Systems tag their cards with plain slugs. Each slug resolves to a researched entry,
 * an honest alias of one, or a "motif": a thing the Atlas has no article on, which gets
 * a page listing where it appears and claims nothing else.
 */
import { symbols } from './data/index.js';
import type { AtlasSymbol } from './data/types.js';

export const ALIASES: Record<string, string> = {
  stars: 'star', sea: 'water', river: 'water', rain: 'water', fountain: 'water',
  snake: 'serpent', oak: 'tree', roots: 'tree',
  owl: 'bird', dove: 'bird', eagle: 'bird', stork: 'bird',
  torch: 'fire', hill: 'mountain', staff: 'wand', pentacle: 'coin', boat: 'ship', road: 'crossroads', gate: 'door',
  garland: 'wreath', laurel: 'wreath', bouquet: 'flower', sunflower: 'flower', iris: 'flower',
};

/** Slugs in use with no article. Add an entry above before claiming any meaning for these. */
export const MOTIFS = [
  'arch', 'bear', 'bed', 'blade', 'blindfold', 'bridge', 'broom', 'bull', 'butterfly', 'castle', 'cat', 'chain', 'child',
  'church', 'city', 'cloak', 'clover', 'coffin', 'crayfish', 'dance', 'desert', 'devil', 'dragon', 'field',
  'flower', 'fox', 'fruit', 'globe', 'goat', 'grape', 'halo', 'hammer', 'harvest', 'jewel', 'lantern', 'leaf',
  'letter', 'lightning', 'man', 'messenger', 'mouse', 'night', 'path', 'pillar', 'pyramid', 'rabbit', 'rainbow',
  'ram', 'ribbon', 'salamander', 'scales', 'scythe', 'seal', 'shell', 'skeleton', 'snail', 'snow', 'sphinx',
  'storm', 'table', 'tent', 'throne', 'tomb', 'toy', 'trumpet', 'veil', 'wall', 'wheat', 'whip', 'wind',
  'window', 'wing', 'wolf', 'woman', 'wreath',
];

const bySlug = new Map(symbols.map((s) => [s.slug, s]));
const motifs = new Set(MOTIFS);

export type Resolved =
  | { kind: 'entry'; slug: string; name: string; symbol: AtlasSymbol }
  | { kind: 'motif'; slug: string; name: string };

export function resolveSymbol(slug: string): Resolved | undefined {
  const target = Object.hasOwn(ALIASES, slug) ? ALIASES[slug]! : slug;
  const symbol = bySlug.get(target);
  if (symbol) return { kind: 'entry', slug: symbol.slug, name: symbol.name, symbol };
  if (motifs.has(target)) return { kind: 'motif', slug: target, name: target[0]!.toUpperCase() + target.slice(1) };
  return undefined;
}
