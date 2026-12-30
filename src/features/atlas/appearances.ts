/** Which cards carry a symbol, read straight from the systems' own tags. */
import { cards as tarot } from '../../systems/tarot/data.js';
import { CARDS as lenormand } from '../../systems/lenormand/data.js';
import { resolveSymbol } from './resolve.js';

export interface Appearance {
  systemId: 'tarot' | 'lenormand';
  entryId: string;
  name: string;
}

export const tagged: { appearance: Appearance; tags: string[] }[] = [
  ...tarot.map((c) => ({ appearance: { systemId: 'tarot' as const, entryId: c.id, name: c.name }, tags: c.atlas })),
  ...lenormand.map((c) => ({ appearance: { systemId: 'lenormand' as const, entryId: String(c.n), name: c.name }, tags: c.symbols })),
];

export function appearancesOf(slug: string): Appearance[] {
  const target = resolveSymbol(slug)?.slug;
  return tagged.filter((t) => t.tags.some((tag) => resolveSymbol(tag)?.slug === target)).map((t) => t.appearance);
}
