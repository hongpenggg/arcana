export type RankId = 'daikichi' | 'kichi' | 'chukichi' | 'shokichi' | 'suekichi' | 'kyo' | 'daikyo';

export interface Rank {
  id: RankId;
  kanji: string;
  romaji: string;
  english: string;
}

export type CategoryId = 'wishes' | 'love' | 'study' | 'work' | 'travel' | 'health' | 'lost' | 'awaited';

export interface Category {
  id: CategoryId;
  kanji: string;
  kana: string;
  romaji: string;
  english: string;
}

export type RankKey = 'D' | 'K' | 'C' | 'S' | 'E' | 'Y' | 'Z';

/** Compact authoring form; see slips.a.ts for the order of fields. */
export type SlipRow = [
  number: number,
  rank: RankKey,
  verse: string,
  overall: string,
  wishes: string,
  love: string,
  study: string,
  work: string,
  travel: string,
  health: string,
  lost: string,
  awaited: string,
  prompt: string,
];

export interface Slip {
  number: number;
  rank: RankId;
  verse: string[];
  overall: string;
  advice: Record<CategoryId, string>;
  prompt: string;
  /** Source record for the text. */
  sourceId: string;
}

export interface Collection {
  id: string;
  name: string;
  /** Plain statement of where the texts come from. */
  provenance: string;
  sourceId: string;
  /** The ranks this collection uses, best first. Order is a property of the collection. */
  ranks: Rank[];
  slips: Slip[];
}
