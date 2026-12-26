/** Records for the history and tarocchi pages; src/core/sources.ts merges these. */
import type { SourceRecord } from '../../core/types.js';

export const sources: SourceRecord[] = [
  {
    id: 'games-wiki-scarto',
    title: 'Scarto',
    author: 'Wikipedia contributors',
    type: 'reference',
    url: 'https://en.wikipedia.org/wiki/Scarto',
    accessed: '2026-12-26',
    licence: 'CC BY-SA',
    supports: 'The rules of Scarto used in the practice game.',
    notes: 'A short encyclopedia summary that cites Michael Dummett, The Game of Tarot (1980). Revision of 23 May 2025.',
  },
  {
    id: 'games-dummett-mcleod',
    title: 'A History of Games Played with the Tarot Pack',
    author: 'Michael Dummett and John McLeod',
    year: '2004',
    type: 'academic',
    supports: 'Further reading on Scarto and the other regional tarot games.',
    notes: 'The standard study. It was not consulted directly for the rules implemented here.',
  },
  {
    id: 'games-farley',
    title: 'A Cultural History of Tarot: From Entertainment to Esotericism',
    author: 'Helen Farley',
    year: '2009',
    type: 'academic',
    supports: 'The path of tarot from a courtly game to an esoteric instrument.',
  },
  {
    id: 'games-morgan',
    title: 'Visconti-Sforza Tarot Cards (MS M.630)',
    author: 'The Morgan Library & Museum',
    type: 'museum',
    url: 'https://www.themorgan.org/manuscript/158525',
    accessed: '2026-12-26',
    supports: 'The surviving hand-painted Milanese cards and where they are held.',
    notes: 'Attribution of the painting is debated.',
  },
  {
    id: 'games-met',
    title: 'Before Fortune-Telling: The History and Structure of Tarot Cards',
    author: 'Tim Husband, The Metropolitan Museum of Art',
    type: 'museum',
    url: 'https://www.metmuseum.org/perspectives/tarot-2',
    accessed: '2026-12-26',
    supports: 'Tarot’s fifteenth-century Italian setting and its late link with fortune-telling.',
    notes: 'Checked through search results; the page itself could not be opened when this was written.',
  },
  {
    id: 'games-vam',
    title: 'Tarot cards',
    author: 'Victoria and Albert Museum',
    type: 'museum',
    url: 'https://www.vam.ac.uk/articles/tarot-cards',
    accessed: '2026-12-26',
    supports: 'Hand-painted Italian cards and the late eighteenth-century turn to fortune-telling.',
    notes: 'Checked through search results; the page itself could not be opened when this was written.',
  },
  ...(
    [
      ['minchiate', 'Minchiate', 'Minchiate', 'The 97-card Florentine game.'],
      ['tarocchini', 'Tarocchini', 'Tarocchini', 'Tarocchino in Bologna.'],
      ['animal', 'Animal Tarot', 'Animal_Tarot', 'German, Belgian and other packs with animal trumps.'],
      ['games', 'Tarot card games', 'Tarot_card_games', 'The spread of the games and those still played.'],
    ] as const
  ).map(
    ([id, title, page, supports]): SourceRecord => ({
      id: `games-wiki-${id}`,
      title,
      author: 'Wikipedia contributors',
      type: 'reference',
      url: `https://en.wikipedia.org/wiki/${page}`,
      accessed: '2026-12-26',
      licence: 'CC BY-SA',
      supports,
    }),
  ),
];
