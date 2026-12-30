/**
 * Every change made to the extracted Legge text (text.en.ts), applied when it is read.
 * Punctuation is first made uniform by rule, then each listed correction replaces one passage of text.
 */
export interface Correction {
  hexagram: number;
  part: 'judgment' | 'image' | number;
  find: string;
  replace: string;
  why: string;
}

/** The scan text mixes straight and curly marks and spaces its dashes unevenly. The words are untouched. */
export const tidy = (text: string): string =>
  text
    .replace(/(^|[\s(\u2014])['\u2018]/g, '$1\u2018')
    .replace(/'/g, '\u2019')
    .replace(/\s*\u2014\s*/g, '\u2014');

export const corrections: readonly Correction[] = [
  { hexagram: 4, part: 2, find: '(even the goodness of women,', replace: '(even the goodness of) women,', why: 'bracket not closed; the 1882 print has this misprint, which Wikisource\'s proofread page marks' },
  { hexagram: 6, part: 3, find: 'per chance', replace: 'perchance', why: 'word broken across two pages; Wikisource\'s proofread pages give one word' },
  { hexagram: 12, part: 'image', find: '(the manifestation) of) his', replace: '(the manifestation of) his', why: 'stray bracket' },
  { hexagram: 13, part: 'image', find: 'with this),', replace: 'with this,', why: 'stray bracket' },
  { hexagram: 13, part: 6, find: 'repre sentative', replace: 'representative', why: 'word split at a line end' },
  { hexagram: 16, part: 'judgment', find: 'indicates that, (in the state', replace: 'Yü indicates that, (in the state', why: 'name lost in extraction; on Wikisource\'s proofread page' },
  { hexagram: 16, part: 'image', find: 'to God,', replace: 'to God, when they associated with Him (at the service) their highest ancestor and their father.', why: 'end of the sentence lost at a page break; restored from the next page of the same scan' },
  { hexagram: 17, part: 'image', find: 'superior man in accordance', replace: 'superior man, in accordance', why: 'comma lost' },
  { hexagram: 17, part: 1, find: 'there will he good', replace: 'there will be good', why: 'he for be' },
  { hexagram: 20, part: 'image', find: 'form Kwân, The', replace: 'form Kwân. The', why: 'comma for full stop' },
  { hexagram: 29, part: 'judgment', find: 'mind is. penetrating', replace: 'mind is penetrating', why: 'speck read as a full stop' },
  { hexagram: 42, part: 'judgment', find: 'Yi indicates', replace: 'Yî indicates', why: 'accent lost; spelling as in the edition\'s contents list' },
  { hexagram: 43, part: 'judgment', find: 'Kwai requires', replace: 'Kwâi requires', why: 'accent lost; spelling as in the contents list' },
  { hexagram: 44, part: 'judgment', find: 'Kau shows', replace: 'Kâu shows', why: 'accent lost; spelling as in the contents list' },
  { hexagram: 46, part: 'judgment', find: 'Shang indicates', replace: 'Shăng indicates', why: 'accent lost; spelling as in the contents list' },
  { hexagram: 46, part: 4, find: 'mount Khî There', replace: 'mount Khî. There', why: 'full stop lost' },
  { hexagram: 47, part: 'judgment', find: 'by) Khwan', replace: 'by) Khwăn', why: 'accent lost; spelling as in the contents list' },
  { hexagram: 47, part: 6, find: 'repent it,’ If', replace: 'repent it.’ If', why: 'comma for full stop (judged from the sense)' },
  { hexagram: 54, part: 5, find: 'Ti-yi', replace: 'Tî-yî', why: 'accents lost; spelling as at hexagram 11, line 5' },
  { hexagram: 55, part: 'judgment', find: 'Fang intimates', replace: 'Făng intimates', why: 'accent lost; spelling as in the contents list' },
  { hexagram: 59, part: 'judgment', find: 'Hwan intimates', replace: 'Hwân intimates', why: 'accent lost; spelling as in the contents list' },
  { hexagram: 59, part: 'image', find: 'form Hwân, The', replace: 'form Hwân. The', why: 'comma for full stop' },
  { hexagram: 62, part: 'judgment', find: 'Hsiao Kwo', replace: 'Hsiâo Kwo', why: 'accent lost; spelling as in the contents list' },
];

export function correct(text: string, hexagram: number, part: Correction['part']): string {
  return corrections
    .filter((c) => c.hexagram === hexagram && c.part === part)
    .reduce((out, c) => out.replace(c.find, c.replace), tidy(text));
}
