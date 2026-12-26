import { CATEGORIES, TRADITIONS, symbols, type AtlasSymbol, type CategoryId, type TraditionId } from './data/index.js';

export interface Filters {
  q: string;
  category: CategoryId | '';
  tradition: TraditionId | '';
}

export function readFilters(params: URLSearchParams): Filters {
  const category = params.get('category') ?? '';
  const tradition = params.get('tradition') ?? '';
  return {
    q: params.get('q') ?? '',
    category: Object.hasOwn(CATEGORIES, category) ? (category as CategoryId) : '',
    tradition: Object.hasOwn(TRADITIONS, tradition) ? (tradition as TraditionId) : '',
  };
}

const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLowerCase();

function haystack(s: AtlasSymbol): string {
  return fold(
    [s.name, ...s.altNames, s.description, s.history, s.period, ...s.contexts, s.absent ?? '', CATEGORIES[s.category],
      ...s.views.flatMap((v) => [TRADITIONS[v.tradition], v.text, v.disputed ?? '']), ...s.connections.map((c) => c.note)].join(' '),
  );
}

const index = new Map(symbols.map((s) => [s.slug, haystack(s)]));

/** Every word of the query must appear somewhere in the entry. */
export function searchSymbols({ q, category, tradition }: Filters): AtlasSymbol[] {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return symbols.filter(
    (s) =>
      (!category || s.category === category) &&
      (!tradition || s.views.some((v) => v.tradition === tradition)) &&
      words.every((w) => index.get(s.slug)!.includes(w)),
  );
}
