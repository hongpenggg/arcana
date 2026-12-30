/** One view over the source texts and the Arcana paraphrases of a hexagram. */
import { commentary } from './commentary.js';
import { correct } from './corrections.js';
import { lineNotes } from './linenotes.js';
import { enText } from './text.en.js';
import { zhText, type Zh } from './text.zh.js';

export interface Passage {
  zh: Zh;
  /** Legge, when a public-domain copy of this passage was available. */
  en?: string;
  /** Arcana editorial paraphrase. */
  note: string;
}

export interface HexagramText {
  judgment: Passage;
  image: Passage;
  /** Bottom line first. */
  lines: Passage[];
  extra?: Passage;
  /** Arcana editorial: historical and philosophical background. */
  context: string;
}

export function hexagramText(number: number): HexagramText {
  const zh = zhText[number - 1];
  if (!zh) throw new RangeError(`No hexagram ${number}`);
  const en = enText[number - 1];
  const c = commentary[number - 1];
  const notes = lineNotes[number - 1] ?? [];
  return {
    judgment: { zh: zh.judgment, en: en && correct(en.judgment, number, 'judgment'), note: c?.judgment ?? '' },
    image: { zh: zh.image, en: en && correct(en.image, number, 'image'), note: c?.image ?? '' },
    lines: zh.lines.map((l, i) => ({ zh: l, en: en && correct(en.lines[i]!, number, i + 1), note: notes[i] ?? '' })),
    extra: zh.extra ? { zh: zh.extra, en: en?.extra ? correct(en.extra, number, 7) : undefined, note: notes[6] ?? '' } : undefined,
    context: c?.context ?? '',
  };
}
