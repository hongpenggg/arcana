/** Standard works behind the Symbolism Atlas; src/core/sources.ts merges these. */
import type { SourceRecord } from '../../../core/types.js';

const book = (id: string, author: string, title: string, year: string, supports: string, type: SourceRecord['type'] = 'academic'): SourceRecord => ({
  id: `atlas-${id}`,
  author,
  title,
  year,
  type,
  supports,
});

export const sources: SourceRecord[] = [
  book('black-green', 'Jeremy Black and Anthony Green', 'Gods, Demons and Symbols of Ancient Mesopotamia', '1992', 'Mesopotamian symbols in the Atlas.'),
  book('wilkinson', 'Richard H. Wilkinson', 'Reading Egyptian Art', '1992', 'Ancient Egyptian signs in the Atlas.'),
  book('eberhard', 'Wolfram Eberhard', 'A Dictionary of Chinese Symbols', '1986', 'Chinese symbolism in the Atlas.', 'reference'),
  book('ferguson', 'George Ferguson', 'Signs and Symbols in Christian Art', '1954', 'Christian iconography in the Atlas.', 'reference'),
  book('hall', 'James Hall', 'Dictionary of Subjects and Symbols in Art', '1974', 'Classical and European art symbolism in the Atlas.', 'reference'),
  { ...book('bible', 'Various', 'The Bible, King James Version', '1611', 'Biblical passages named in the Atlas.', 'primary-text'), licence: 'Public domain in most countries; Crown rights in the United Kingdom' },
  { ...book('kojiki', 'Basil Hall Chamberlain (translator)', 'The Kojiki', '1882', 'Japanese myths named in the Atlas.', 'primary-text'), licence: 'Public domain text' },
  { ...book('legge', 'James Legge (translator)', 'The Yî King, Sacred Books of the East, volume 16', '1882', 'Hexagrams and the trigram associations listed in the Shuogua commentary.', 'primary-text'), licence: 'Public domain text' },
  book('hesiod', 'Hesiod', 'Theogony', 'about 700 BCE', 'Greek myths named in the Atlas.', 'primary-text'),
  book('ovid', 'Ovid', 'Fasti', 'first century CE', 'Roman customs concerning Janus.', 'primary-text'),
  {
    id: 'atlas-editorial',
    author: 'Arcana editorial',
    title: 'Symbolism Atlas descriptions and drawings',
    year: '2026',
    type: 'editorial',
    supports: 'Descriptions, summaries and the line-drawn plates, written and drawn for this app.',
  },
];
