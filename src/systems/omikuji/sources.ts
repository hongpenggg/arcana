import type { SourceRecord } from '../../core/types.js';

const ACCESSED = '2026-12-26';

export const sources: SourceRecord[] = [
  {
    id: 'omikuji-arcana-editorial',
    basis: 'own',
    title: 'Arcana modern omikuji collection',
    author: 'Arcana editorial',
    type: 'editorial',
    supports: 'All fifty slips: verses, overall readings, category notes and reflection prompts.',
    notes: 'Written for this app. Not the text of any shrine or temple.',
  },
  {
    id: 'omikuji-wikipedia',
    basis: 'opened',
    title: 'O-mikuji',
    author: 'Wikipedia contributors',
    type: 'reference',
    url: 'https://en.wikipedia.org/wiki/O-mikuji',
    accessed: ACCESSED,
    licence: 'CC BY-SA 4.0',
    supports:
      'The hundred lots attributed to Ryōgen (Ganzan Daishi), their relation to the Tiānzhú lots of Southern Song China, Tenkai’s part in spreading them, and tying slips.',
    notes: 'Used for orientation. The attribution to Ryōgen is traditional rather than demonstrated.',
  },
  {
    id: 'omikuji-sensoji-faq',
    basis: 'summary',
    title: 'よくあるご質問 (frequently asked questions)',
    author: 'Sensō-ji',
    type: 'primary-text',
    url: 'https://www.senso-ji.jp/faq/',
    accessed: ACCESSED,
    supports: 'Sensō-ji’s lots are Kannon hundred lots; it keeps the old form, with many 凶, and invites visitors to tie a 凶 slip at the place provided.',
    notes: 'Checked through a web search summary of the page.',
  },
  {
    id: 'omikuji-toyokeizai',
    basis: 'summary',
    title: 'Report on omikuji ranks and makers',
    author: 'Toyo Keizai Online',
    type: 'reference',
    url: 'https://toyokeizai.net/articles/-/101073',
    accessed: ACCESSED,
    supports: 'The reported count of thirty 凶 in the traditional set of one hundred.',
    notes: 'Checked through a web search summary of the article. Counts vary between sets.',
  },
  {
    id: 'omikuji-kokugakuin',
    basis: 'summary',
    title: 'Encyclopedia of Shinto: omikuji',
    author: 'Kokugakuin University',
    type: 'museum',
    url: 'https://d-museum.kokugakuin.ac.jp/eos/detail/?id=9966',
    accessed: ACCESSED,
    supports: 'Many omikuji sold in Japan carry texts whose copyright is held by Joshidōsha in Yamaguchi Prefecture.',
    notes: 'Checked through a web search summary of the entry.',
  },
];
