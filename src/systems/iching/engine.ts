import type { IChingResult, LineValue, OracleEngine } from '../../core/types.js';
import { castLines, HEADS, TAILS, toResult, type CastMethod } from './cast.js';
import type { Hexagram } from './data.js';
import { lineLabel, lineName, readCast, usesExtraLine, zhuXiEmphasis, type Passage as Pointer } from './reading.js';
import { isYang } from './relations.js';
import { hexagramText, type Passage } from './text.js';

export interface IChingOptions {
  method: CastMethod;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A line must be what its own trace produces. */
function traceGives(method: CastMethod, trace: unknown, line: unknown): boolean {
  if (!Array.isArray(trace) || trace.length !== 3 || !trace.every((n) => Number.isInteger(n))) return false;
  const [a, b, c] = trace as [number, number, number];
  if (method === 'coins') {
    return [a, b, c].every((v) => v === HEADS || v === TAILS) && a + b + c === line;
  }
  return (a === 5 || a === 9) && (b === 4 || b === 8) && (c === 4 || c === 8) && (49 - a - b - c) / 4 === line;
}

function validate(value: unknown): value is IChingResult {
  try {
    if (!isRecord(value)) return false;
    const keys = Object.keys(value);
    if (keys.length !== 4 || !['systemId', 'method', 'lines', 'trace'].every((k) => keys.includes(k))) return false;
    const { systemId, method, lines, trace } = value;
    if (systemId !== 'iching' || (method !== 'coins' && method !== 'yarrow')) return false;
    if (!Array.isArray(lines) || lines.length !== 6 || !Array.isArray(trace) || trace.length !== 6) return false;
    // A plain loop, so holes in a sparse array are checked too.
    for (let i = 0; i < 6; i++) {
      if (![6, 7, 8, 9].includes(lines[i] as LineValue)) return false;
      if (!traceGives(method, trace[i], lines[i])) return false;
    }
    return true;
  } catch {
    return false;
  }
}

const title = (h: Hexagram) => `${h.number} ${h.traditional} ${h.pinyin}, ${h.english}`;
const trigramLine = (h: Hexagram) =>
  `${h.upper.chinese} ${h.upper.image} above ${h.lower.chinese} ${h.lower.image}`;
const methodName = (m: CastMethod) => (m === 'coins' ? 'Three coins' : 'Yarrow stalks');

const quote = (label: string, p: Passage): string =>
  `${label}\n  原文: ${p.zh[0]}${p.en ? `\n  Legge 1882: ${p.en}` : ''}`;

function pointerText(p: Pointer): string {
  if (p.part === 'judgment') return `judgment of ${p.hexagram}`;
  if (p.part === 'extra') return `the extra line (用九 or 用六) of ${p.hexagram}`;
  return `${lineName(p.part).toLowerCase()} of ${p.hexagram}`;
}

function summarise(result: IChingResult) {
  const cast = readCast(result);
  const { primary, relating, changing } = cast;
  const headline = `Hexagram ${primary.number}, ${primary.english}${
    relating ? `, changing to ${relating.number}, ${relating.english}` : ''
  }`;
  const items = [
    { label: 'Hexagram', value: title(primary) },
    {
      label: 'Changing lines',
      value: changing.length ? changing.map((n) => lineLabel(n, isYang(result.lines[n - 1]!))).join('、') : 'None',
    },
    ...(relating ? [{ label: 'Relating hexagram', value: title(relating) }] : []),
  ];
  const searchText = [primary, relating]
    .flatMap((h) => (h ? [h.number, h.traditional, h.simplified, h.pinyin, h.english, h.legge] : []))
    .concat('I Ching', '易經', methodName(result.method))
    .join(' ');
  return { headline, method: methodName(result.method), items, searchText };
}

function buildContext(result: IChingResult): string {
  const cast = readCast(result);
  const { primary, relating, changing } = cast;
  const text = hexagramText(primary.number);
  const out: string[] = [
    'I Ching (易經, Zhouyi). Chinese received text and James Legge’s 1882 translation are historical sources; lines marked "Arcana" are modern editorial paraphrase. Changing lines are read with the usual modern approach unless stated.',
    `Method: ${methodName(result.method)}. Lines bottom to top: ${result.lines.join(' ')} (6 old yin, 7 young yang, 8 young yin, 9 old yang).`,
    `\nFirst hexagram: ${title(primary)} (${trigramLine(primary)})`,
    quote('Judgment', text.judgment),
    `  Arcana: ${text.judgment.note}`,
    quote('Image (大象)', text.image),
    `  Arcana: ${text.image.note}`,
  ];
  if (!changing.length) {
    out.push('\nNo changing lines, so there is no relating hexagram.');
  } else {
    out.push('\nChanging lines:');
    for (const n of changing) {
      out.push(quote(`${lineName(n)} (${lineLabel(n, isYang(result.lines[n - 1]!))})`, text.lines[n - 1]!));
      out.push(`  Arcana: ${text.lines[n - 1]!.note}`);
    }
    if (usesExtraLine(cast) && text.extra) {
      out.push(quote('All lines changing', text.extra), `  Arcana: ${text.extra.note}`);
    }
  }
  if (relating) {
    const r = hexagramText(relating.number);
    out.push(
      `\nRelating hexagram (formed when the changing lines turn over): ${title(relating)} (${trigramLine(relating)})`,
      quote('Judgment', r.judgment),
      `  Arcana: ${r.judgment.note}`,
      quote('Image (大象)', r.image),
    );
  }
  const emphasis = zhuXiEmphasis(result);
  out.push(
    `\nZhu Xi’s emphasis (one historical convention, 12th century): ${emphasis.rule} Weighted: ${emphasis.passages
      .map((p) => `${pointerText(p)}${p.chief ? ' (chief)' : ''}`)
      .join('; ')}.`,
  );
  // Line texts of the relating hexagram are only quoted when Zhu Xi's rules point to them.
  for (const p of emphasis.passages) {
    if (relating && p.hexagram === relating.number && typeof p.part === 'number') {
      out.push(quote(`${lineName(p.part)} of ${relating.number}`, hexagramText(relating.number).lines[p.part - 1]!));
    }
  }
  return out.join('\n');
}

export const engine: OracleEngine<'iching', IChingOptions> = {
  systemId: 'iching',
  defaultOptions: () => ({ method: 'coins' }),
  generate: (options, rng) => {
    const method = options?.method === 'yarrow' ? 'yarrow' : 'coins';
    return toResult(method, castLines(method, rng));
  },
  validate,
  summarise,
  buildContext,
};
