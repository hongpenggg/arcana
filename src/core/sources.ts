/**
 * The source registry: standard works behind the system definitions, plus each system's
 * and the history pages' own records. Ids are unique; the first record for an id wins.
 * The core-* records were checked against catalogue or publisher listings on 2026-12-26.
 * Records are small and carry no system content, so lookup stays synchronous.
 */
import { sources as atlas } from '../features/atlas/data/sources.js';
import { sources as games } from '../features/games/sources.js';
import { sources as geomancy } from '../systems/geomancy/sources.js';
import { sources as iching } from '../systems/iching/sources.js';
import { sources as kaucim } from '../systems/kaucim/sources.js';
import { sources as lenormand } from '../systems/lenormand/sources.js';
import { sources as omikuji } from '../systems/omikuji/sources.js';
import { sources as runes } from '../systems/runes/sources.js';
import { sources as tarot } from '../systems/tarot/sources.js';
import type { SourceRecord, SystemId } from './types.js';

export const coreSources: SourceRecord[] = [
  {
    id: 'core-dummett-game',
    basis: 'summary',
    title: 'The Game of Tarot',
    author: 'Michael Dummett',
    year: '1980',
    type: 'academic',
    supports: 'Tarot began as a trick-taking card game in fifteenth-century northern Italy.',
  },
  {
    id: 'core-wicked-pack',
    basis: 'summary',
    title: 'A Wicked Pack of Cards: The Origins of the Occult Tarot',
    author: 'Ronald Decker, Thierry Depaulis and Michael Dummett',
    year: '1996',
    type: 'academic',
    supports: 'Occult and fortune-telling uses of tarot date from late eighteenth-century France.',
  },
  {
    id: 'core-waite-key',
    basis: 'summary',
    title: 'The Pictorial Key to the Tarot',
    author: 'Arthur Edward Waite',
    year: '1911',
    type: 'primary-text',
    licence: 'Public domain text',
    url: 'https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot',
    accessed: '2026-12-26',
    supports: 'The stated intentions behind the Rider-Waite-Smith deck.',
    notes: 'Released in 1910 with a 1911 imprint. A statement of one occultist reading, not evidence of the cards’ earlier history.',
  },
  {
    id: 'core-hechtel-game',
    basis: 'summary',
    title: 'Das Spiel der Hofnung (The Game of Hope)',
    author: 'Johann Kaspar Hechtel',
    year: 'about 1799',
    type: 'primary-text',
    supports: 'The 36 subjects and numbering later used by the Petit Lenormand.',
    notes: 'A board-and-card race game published in Nuremberg, not a divination manual.',
  },
  {
    id: 'core-smith-yijing',
    basis: 'summary',
    title: 'Fathoming the Cosmos and Ordering the World: The Yijing and Its Evolution in China',
    author: 'Richard J. Smith',
    year: '2008',
    type: 'academic',
    url: 'https://www.upress.virginia.edu/title/2188',
    accessed: '2026-12-26',
    supports: 'The history of the Yijing as divination manual, classic and philosophical text.',
  },
  {
    id: 'core-strickmann-oracle',
    basis: 'summary',
    title: 'Chinese Poetry and Prophecy: The Written Oracle in East Asia',
    author: 'Michel Strickmann, edited by Bernard Faure',
    year: '2005',
    type: 'academic',
    url: 'https://sup.org/books/cite/?id=3284',
    accessed: '2026-12-26',
    supports: 'Temple lot poems in China and their relatives in Japan.',
  },
  {
    id: 'core-reader-tanabe',
    basis: 'summary',
    title: 'Practically Religious: Worldly Benefits and the Common Religion of Japan',
    author: 'Ian Reader and George J. Tanabe, Jr',
    year: '1998',
    type: 'academic',
    supports: 'Omikuji within everyday practice at Japanese temples and shrines.',
  },
  {
    id: 'core-savage-smith',
    basis: 'summary',
    title: 'Islamic Geomancy and a Thirteenth-Century Divinatory Device',
    author: 'Emilie Savage-Smith and Marion B. Smith',
    year: '1980',
    type: 'academic',
    supports: 'Arabic geomancy (ʿilm al-raml) and its procedure.',
  },
  {
    id: 'core-skinner-geomancy',
    basis: 'summary',
    title: 'Terrestrial Astrology: Divination by Geomancy',
    author: 'Stephen Skinner',
    year: '1980',
    type: 'specialist',
    supports: 'The spread of geomancy into Latin Europe and the sixteen Latin figures.',
  },
  {
    id: 'core-barnes-runes',
    basis: 'summary',
    title: 'Runes: A Handbook',
    author: 'Michael P. Barnes',
    year: '2012',
    type: 'academic',
    supports: 'Runes as writing systems, and the limits of evidence for runic divination.',
  },
  {
    id: 'core-tacitus-germania',
    basis: 'opened',
    title: 'Germania, chapter 10',
    author: 'Tacitus',
    year: '98 CE',
    type: 'primary-text',
    url: 'https://www.gutenberg.org/ebooks/2995',
    accessed: '2026-12-29',
    licence: 'Public domain translation',
    supports: 'An outsider’s account of lot-casting with marked slips among Germanic peoples.',
    notes: 'The text does not say the marks were runes.',
  },
];

function merge(lists: SourceRecord[][]): SourceRecord[] {
  const byId = new Map<string, SourceRecord>();
  for (const record of lists.flat()) if (!byId.has(record.id)) byId.set(record.id, record);
  return [...byId.values()];
}

const bySystem: Record<SystemId, SourceRecord[]> = {
  tarot,
  lenormand,
  iching,
  omikuji,
  kaucim,
  geomancy,
  runes,
};

export const allSources: SourceRecord[] = merge([coreSources, ...Object.values(bySystem), games, atlas]);

const index = new Map(allSources.map((s) => [s.id, s]));

export function getSource(id: string): SourceRecord | undefined {
  return index.get(id);
}

/** Records used by the history and tarocchi pages. */
export const historySources: SourceRecord[] = games;

export const atlasSources: SourceRecord[] = atlas;

export function sourcesForSystem(id: SystemId): SourceRecord[] {
  return bySystem[id];
}
