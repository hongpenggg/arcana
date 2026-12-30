import { educationalRows } from './educational.js';
import { guandiEnglishA } from './guandi.en.a.js';
import { guandiEnglishB } from './guandi.en.b.js';
import { guandiSource } from './guandi.source.js';
import type { Collection, Lot } from './types.js';

export const GRADES: Record<string, string> = {
  上上: 'highest',
  大吉: 'great fortune',
  上吉: 'upper fortune',
  中吉: 'middle fortune',
  下吉: 'lower fortune',
  上平: 'upper even',
  中平: 'middle even',
  下平: 'lower even',
  下下: 'lowest',
  上: 'upper',
  中: 'middle',
  下: 'lower',
};

const grade = (g: string): Pick<Lot, 'grade' | 'gradeEnglish'> => ({ grade: g, gradeEnglish: GRADES[g] ?? g });

const english = new Map([...guandiEnglishA, ...guandiEnglishB].map((row) => [row[0], row]));

function guandiLot([number, g, title, verse]: (typeof guandiSource)[number]): Lot {
  const row = english.get(number);
  if (!row) throw new Error(`Guan Di lot ${number} has no translation.`);
  const [, titleEnglish, translation, explanation] = row;
  return { number, ...grade(g), title, titleEnglish, verse, translation: translation.split('/'), explanation };
}

export const guandi: Collection = {
  id: 'guandi-100',
  name: 'Guan Di hundred lots',
  nativeName: '關聖帝君靈籤',
  kind: 'documented',
  language: 'zh-Hant',
  label: 'A documented classical collection. The Chinese verse is from the source; the English is Arcana editorial translation.',
  provenance: {
    origin: 'Lots used in the worship of Guan Di (關帝). This transcription is not tied to one temple of today.',
    sourceText: '關聖帝君靈籤 on Chinese Wikisource, which describes a Qing printed edition and shows a scan from Harvard.',
    translation: 'Arcana editorial translation and explanation, written for this app.',
    licence: 'The source text is tagged public domain (PD-old) on Wikisource. Modern commentary on those pages is not used.',
    context:
      'Guan Di, honoured from the historical general Guan Yu, is worshipped in temples across China and the diaspora. Printed lot books pair each verse with a story heading and a grade.',
    notes:
      'Characters follow the online transcription, which has not been checked line by line against the scan here. Other printings and temples differ in wording, grade and headings.',
  },
  sourceIds: ['kaucim-guandi-wikisource', 'kaucim-arcana-translation'],
  lots: guandiSource.map(guandiLot),
};

export const educational: Collection = {
  id: 'arcana-educational',
  name: 'Arcana educational lots',
  kind: 'educational',
  language: 'en',
  label: 'An original teaching collection written for Arcana. It is not a temple collection.',
  provenance: {
    origin: 'Written for this app. No place of origin in any temple.',
    sourceText: 'Original English verses.',
    translation: 'None needed.',
    licence: 'Arcana editorial.',
    context: 'Twenty-eight lots that show how a lot collection is put together: a number, a grade, a verse and an explanation.',
    notes: 'These are not historical lots and no deity is quoted or implied.',
  },
  sourceIds: ['kaucim-arcana-educational'],
  lots: educationalRows.map(([number, g, title, verse, explanation, counsel, prompt]) => ({
    number,
    ...grade(g),
    title,
    verse: verse.split('/'),
    explanation,
    counsel,
    prompt,
  })),
};

export const collections: Collection[] = [guandi, educational];

export const getCollection = (id: string): Collection | undefined => collections.find((c) => c.id === id);

export const getLot = (collectionId: string, number: number): Lot | undefined =>
  getCollection(collectionId)?.lots.find((l) => l.number === number);
