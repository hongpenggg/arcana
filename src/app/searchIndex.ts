import { definitions } from '../core/definitions.js';

export interface SearchItem {
  to: string;
  label: string;
  group: string;
  /** Lower-case text the query is matched against. */
  text: string;
}

const item = (to: string, label: string, group: string, extra: string[] = []): SearchItem => ({
  to,
  label,
  group,
  text: [label, ...extra].join(' ').toLowerCase(),
});

const MAJORS = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers',
  'The Chariot', 'Strength', 'The Hermit', 'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World',
];
const RANKS = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];
const SUITS = ['cups', 'wands', 'swords', 'pentacles'];
const LENORMAND = [
  'Rider', 'Clover', 'Ship', 'House', 'Tree', 'Clouds', 'Snake', 'Coffin', 'Bouquet', 'Scythe', 'Whip', 'Birds',
  'Child', 'Fox', 'Bear', 'Stars', 'Stork', 'Dog', 'Tower', 'Garden', 'Mountain', 'Crossroads', 'Mice', 'Heart',
  'Ring', 'Book', 'Letter', 'Man', 'Woman', 'Lilies', 'Sun', 'Moon', 'Key', 'Fish', 'Anchor', 'Cross',
];
const FIGURES = [
  'Via', 'Populus', 'Conjunctio', 'Carcer', 'Fortuna Major', 'Fortuna Minor', 'Acquisitio', 'Amissio', 'Laetitia',
  'Tristitia', 'Puella', 'Puer', 'Albus', 'Rubeus', 'Caput Draconis', 'Cauda Draconis',
];
/** [id used in the address, familiar modern name, reconstructed form]. */
const RUNES: [string, string, string][] = [
  ['fehu', 'Fehu', 'fehu'], ['uruz', 'Uruz', 'ūruz'], ['thurisaz', 'Thurisaz', 'þurisaz'], ['ansuz', 'Ansuz', 'ansuz'],
  ['raido', 'Raidho', 'raidō'], ['kaunan', 'Kenaz', 'kaunan'], ['gebo', 'Gebo', 'gebō'], ['wunjo', 'Wunjo', 'wunjō'],
  ['hagalaz', 'Hagalaz', 'haglaz'], ['naudiz', 'Nauthiz', 'naudiz'], ['isaz', 'Isa', 'īsaz'], ['jera', 'Jera', 'jēra'],
  ['eihwaz', 'Eihwaz', 'eihwaz'], ['perthro', 'Perthro', 'perþō'], ['algiz', 'Algiz', 'algiz'], ['sowilo', 'Sowilo', 'sōwilō'],
  ['tiwaz', 'Tiwaz', 'tīwaz'], ['berkanan', 'Berkano', 'berkanan'], ['ehwaz', 'Ehwaz', 'ehwaz'], ['mannaz', 'Mannaz', 'mannaz'],
  ['laguz', 'Laguz', 'laguz'], ['ingwaz', 'Ingwaz', 'ingwaz'], ['dagaz', 'Dagaz', 'dagaz'], ['othala', 'Othala', 'ōþala'],
];

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

export const SEARCH_INDEX: SearchItem[] = [
  ...definitions.map((d) => item(`/oracles/${d.id}`, d.name, 'Oracle', [...d.alternateNames, d.nativeName ?? ''])),
  ...MAJORS.map((name, i) => item(`/encyclopedia/tarot/major-${i}`, name, 'Tarot card')),
  ...SUITS.flatMap((suit) =>
    RANKS.map((rank, i) =>
      item(`/encyclopedia/tarot/${suit}-${i + 1}`, `${rank} of ${suit[0]!.toUpperCase()}${suit.slice(1)}`, 'Tarot card'),
    ),
  ),
  ...LENORMAND.map((name, i) => item(`/encyclopedia/lenormand/${i + 1}`, name, 'Lenormand card', [String(i + 1)])),
  ...Array.from({ length: 64 }, (_, i) => item(`/encyclopedia/iching/${i + 1}`, `Hexagram ${i + 1}`, 'I Ching')),
  ...FIGURES.map((name) => item(`/encyclopedia/geomancy/${slug(name)}`, name, 'Geomantic figure')),
  ...RUNES.map(([id, name, proto]) => item(`/encyclopedia/runes/${id}`, name, 'Rune', [proto])),
];

export function search(query: string, limit = 12): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  // "moon" should rank The Moon alongside Moon, so the article is ignored.
  const starts = SEARCH_INDEX.filter((i) => i.text.startsWith(q) || i.text.replace(/^the /, '').startsWith(q));
  const rest = SEARCH_INDEX.filter((i) => !starts.includes(i) && i.text.includes(q));
  return [...starts, ...rest].slice(0, limit);
}
