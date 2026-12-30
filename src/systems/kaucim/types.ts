export interface Lot {
  number: number;
  /** Grade as the collection gives it, in Chinese. */
  grade: string;
  gradeEnglish: string;
  /** Story heading (documented) or title (educational), in the collection's own language. */
  title: string;
  titleEnglish?: string;
  /** Verse lines in the collection's own language. */
  verse: string[];
  /** Arcana editorial translation, one entry per verse line, for a Chinese collection. */
  translation?: string[];
  explanation: string;
  counsel?: string;
  prompt?: string;
}

export interface Collection {
  id: string;
  name: string;
  nativeName?: string;
  kind: 'documented' | 'educational';
  language: 'zh-Hant' | 'en';
  /** One sentence shown wherever a lot appears. */
  label: string;
  provenance: {
    origin: string;
    sourceText: string;
    translation: string;
    licence: string;
    context: string;
    notes: string;
  };
  sourceIds: string[];
  lots: Lot[];
}
