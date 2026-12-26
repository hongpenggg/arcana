import { slipsA } from './slips.a.js';
import { slipsB } from './slips.b.js';
import type { Category, Collection, Rank, RankId, RankKey, Slip, SlipRow } from './types.js';

export const RANKS: Record<RankId, Rank> = {
  daikichi: { id: 'daikichi', kanji: '大吉', romaji: 'daikichi', english: 'great fortune' },
  kichi: { id: 'kichi', kanji: '吉', romaji: 'kichi', english: 'good fortune' },
  chukichi: { id: 'chukichi', kanji: '中吉', romaji: 'chūkichi', english: 'middle fortune' },
  shokichi: { id: 'shokichi', kanji: '小吉', romaji: 'shōkichi', english: 'small fortune' },
  suekichi: { id: 'suekichi', kanji: '末吉', romaji: 'suekichi', english: 'fortune later' },
  kyo: { id: 'kyo', kanji: '凶', romaji: 'kyō', english: 'misfortune' },
  daikyo: { id: 'daikyo', kanji: '大凶', romaji: 'daikyō', english: 'great misfortune' },
};

export const CATEGORIES: Category[] = [
  { id: 'wishes', kanji: '願望', kana: 'がんぼう', romaji: 'ganbō', english: 'Wishes' },
  { id: 'love', kanji: '恋愛', kana: 'れんあい', romaji: 'ren’ai', english: 'Love' },
  { id: 'study', kanji: '学問', kana: 'がくもん', romaji: 'gakumon', english: 'Study' },
  { id: 'work', kanji: '仕事', kana: 'しごと', romaji: 'shigoto', english: 'Work' },
  { id: 'travel', kanji: '旅行', kana: 'りょこう', romaji: 'ryokō', english: 'Travel' },
  { id: 'health', kanji: '健康', kana: 'けんこう', romaji: 'kenkō', english: 'Health' },
  { id: 'lost', kanji: '失物', kana: 'うせもの', romaji: 'usemono', english: 'Lost things' },
  { id: 'awaited', kanji: '待人', kana: 'まちびと', romaji: 'machibito', english: 'The awaited person' },
];

const RANK_KEYS: Record<RankKey, RankId> = {
  D: 'daikichi',
  K: 'kichi',
  C: 'chukichi',
  S: 'shokichi',
  E: 'suekichi',
  Y: 'kyo',
  Z: 'daikyo',
};

const EDITORIAL = 'omikuji-arcana-editorial';

function toSlip([number, rank, verse, overall, wishes, love, study, work, travel, health, lost, awaited, prompt]: SlipRow): Slip {
  return {
    number,
    rank: RANK_KEYS[rank],
    verse: verse.split('/'),
    overall,
    advice: { wishes, love, study, work, travel, health, lost, awaited },
    prompt,
    sourceId: EDITORIAL,
  };
}

export const arcanaModern: Collection = {
  id: 'arcana-modern',
  name: 'Arcana modern collection',
  provenance:
    'An original modern collection inspired by the omikuji format. It is not from any shrine or temple; the verses and notes are Arcana editorial.',
  sourceId: EDITORIAL,
  ranks: (['daikichi', 'kichi', 'chukichi', 'shokichi', 'suekichi', 'kyo', 'daikyo'] as const).map((id) => RANKS[id]),
  slips: [...slipsA, ...slipsB].map(toSlip),
};

export const collections: Collection[] = [arcanaModern];

export const getCollection = (id: string): Collection | undefined => collections.find((c) => c.id === id);

export const getSlip = (collectionId: string, number: number): Slip | undefined =>
  getCollection(collectionId)?.slips.find((s) => s.number === number);

/** How many slips carry each rank, in the collection's own order. */
export const distribution = (collection: Collection): { rank: Rank; count: number }[] =>
  collection.ranks.map((rank) => ({ rank, count: collection.slips.filter((s) => s.rank === rank.id).length }));

export const RANK_ORDER_NOTE =
  'This collection ranks 吉 above 中吉. Shrines and temples differ: some put 中吉 above 吉, some add ranks such as 半吉 or 末小吉, some leave out 大凶 altogether. Ask at the place itself rather than assuming one ladder.';
