import type { SourceRecord } from '../../core/types.js';

export const sources: SourceRecord[] = [
  {
    id: 'tarot-waite-key',
    title: 'The Pictorial Key to the Tarot',
    author: 'Arthur Edward Waite',
    year: '1911',
    type: 'primary-text',
    url: 'https://www.gutenberg.org/ebooks/43548',
    accessed: '2026-12-26',
    licence: 'Public domain text',
    supports: 'The quoted divinatory meanings, the Waite-Smith symbolism and the ten-card method.',
    notes: 'Quoted from the Project Gutenberg transcription of the reprint titled The Illustrated Key to the Tarot, not from a first-edition scan.',
  },
  {
    id: 'tarot-decker-dummett',
    title: 'A Wicked Pack of Cards: The Origins of the Occult Tarot',
    author: 'Ronald Decker, Thierry Depaulis and Michael Dummett',
    year: '1996',
    type: 'academic',
    supports: 'Court de Gébelin, Etteilla and the French origin of tarot divination.',
  },
  {
    id: 'tarot-dummett-game',
    title: 'The Game of Tarot',
    author: 'Michael Dummett',
    year: '1980',
    type: 'academic',
    supports: 'Tarot as a trick-taking game, the Visconti packs and the Marseille pattern.',
  },
  {
    id: 'tarot-golden-dawn',
    title: 'The Golden Dawn',
    author: 'Israel Regardie (editor)',
    year: '1937 to 1940',
    type: 'primary-text',
    supports: 'The Golden Dawn astrological and elemental attributions, including its Book T.',
    notes: 'These are one occult order’s system. Other schools assign the cards differently.',
  },
  {
    id: 'tarot-art',
    title: 'Card images and their attribution file',
    author: 'Arcana Mystica',
    type: 'editorial',
    supports: 'The source and licence of each card image, listed per file in the repository.',
  },
];
