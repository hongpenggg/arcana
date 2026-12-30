import { useId } from 'react';
import { Link } from 'react-router';
import type { LineValue, ResultOf } from '../../core/types.js';
import type { Hexagram } from './data.js';
import { Figure } from './Figure.js';
import { NamePlate } from './NamePlate.js';
import { PassageView, ScriptControls, useScript } from './Passages.js';
import { lineLabel, lineName, readCast, usesExtraLine, zhuXiEmphasis, type Cast, type Emphasis } from './reading.js';
import { isChanging, isYang } from './relations.js';
import { hexagramText } from './text.js';
import './styles.css';

export const entryPath = (h: Hexagram) => `/encyclopedia/iching/${h.id}`;

/** The second hexagram's lines, all settled. */
export const settled = (lines: readonly LineValue[]): LineValue[] =>
  lines.map((v) => (v === 9 ? 8 : v === 6 ? 7 : v));

function relationship(cast: Cast): string[] {
  const { primary, relating, changing } = cast;
  if (!relating) {
    return [
      'No line is moving, so the cast rests in one hexagram. Read the judgment and image as a picture of the situation as it stands.',
    ];
  }
  const describe = (which: 'lower' | 'upper') => {
    const a = primary[which];
    const b = relating[which];
    return a.id === b.id
      ? `The ${which} trigram stays ${a.image}.`
      : `The ${which} trigram turns from ${a.image} to ${b.image}.`;
  };
  return [
    `${changing.length === 1 ? 'One line moves' : `${changing.length} lines move`}: ${changing
      .map((n) => lineName(n).toLowerCase())
      .join(', ')}. When they turn into their opposites, ${primary.english} becomes ${relating.english}.`,
    `${describe('lower')} ${describe('upper')}`,
    'A common way to read the pair is to take the first as the situation now and the second as where its moving parts lead. That is a convention of reading, not a forecast.',
  ];
}

function ZhuXi({ emphasis }: { emphasis: Emphasis }) {
  const name = (p: Emphasis['passages'][number]) =>
    p.part === 'judgment' ? 'judgment' : p.part === 'extra' ? 'extra line' : lineName(p.part).toLowerCase();
  return (
    <details className="ic-details">
      <summary>Zhu Xi’s emphasis: which text to weigh</summary>
      <p className="mt-2">{emphasis.rule}</p>
      <ul className="mt-2 list-disc pl-5">
        {emphasis.passages.map((p, i) => {
          const zh = hexagramText(p.hexagram);
          const passage = p.part === 'judgment' ? zh.judgment : p.part === 'extra' ? zh.extra! : zh.lines[p.part - 1]!;
          return (
            <li key={i}>
              Hexagram {p.hexagram}, {name(p)}
              {p.chief && emphasis.passages.length > 1 ? ' (given more weight)' : ''}: <span lang="zh-Hant">{passage.zh[0]}</span>{' '}
              {passage.note}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-muted">
        From Zhu Xi’s twelfth-century handbook for consulting the Changes. It is one convention among several; many readers today
        read every changing line.
      </p>
    </details>
  );
}

export interface IChingViewProps {
  result: ResultOf<'iching'>;
  compact?: boolean;
  /** Set by the casting room so the moving lines are seen to move. Saved readings never animate. */
  animate?: boolean;
}

export default function ResultView({ result, compact = false, animate = false }: IChingViewProps) {
  const [script, setScript] = useScript();
  const id = useId();
  const cast = readCast(result);
  const { primary, relating, changing } = cast;
  const text = hexagramText(primary.number);
  const second = relating ? hexagramText(relating.number) : undefined;
  const size = compact ? 'small' : 'large';
  const figures = (
    <div className="ic-figures">
      <figure>
        <Figure lines={result.lines} label={`Hexagram ${primary.number}, ${primary.english}`} size={size} />
        <figcaption>
          {primary.number} {primary.english}
        </figcaption>
      </figure>
      {relating && (
        <figure className={animate ? 'ic-forming' : undefined}>
          <Figure
            lines={settled(result.lines)}
            label={`Relating hexagram ${relating.number}, ${relating.english}`}
            size={size}
            turned={animate ? changing : []}
          />
          <figcaption>
            {relating.number} {relating.english}
          </figcaption>
        </figure>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className="ic-compact">
        {figures}
        <div className="min-w-0">
          <p>
            <span lang="zh-Hant" className="font-display text-xl">
              {primary.traditional}
              {relating && ` 之 ${relating.traditional}`}
            </span>
          </p>
          <p className="text-sm">{text.judgment.note}</p>
          {changing.length > 0 && (
            <p className="text-sm text-muted">Changing: {changing.map((n) => lineName(n).toLowerCase()).join(', ')}.</p>
          )}
        </div>
      </div>
    );
  }

  const heading = (label: string) => <h3 className="ic-h3">{label}</h3>;
  return (
    <article className="ic-reading">
      <div className="ic-head">
        <NamePlate hexagram={primary} simplified={script.simplified} />
        {figures}
      </div>
      <ScriptControls script={script} onChange={setScript} />

      <section aria-labelledby={`${id}-first`}>
        <h2 id={`${id}-first`} className="sr-only">
          The hexagram cast
        </h2>
        <PassageView passage={text.judgment} script={script} heading={heading('Judgment')} />
        <PassageView passage={text.image} script={script} heading={heading('Image')} />
      </section>

      <section aria-labelledby={`${id}-changing`}>
        <h2 id={`${id}-changing`} className="ic-h2">
          Changing lines
        </h2>
        {changing.length === 0 && <p className="mt-2">None. All six lines are settled.</p>}
        {changing.map((n) => (
          <PassageView
            key={n}
            passage={text.lines[n - 1]!}
            script={script}
            heading={
              <h3 className="ic-h3">
                <span className="text-accent" aria-hidden="true">
                  {result.lines[n - 1] === 9 ? '○' : '×'}
                </span>{' '}
                {lineName(n)}, <span lang="zh-Hant">{lineLabel(n, isYang(result.lines[n - 1]!))}</span>
              </h3>
            }
          />
        ))}
        {usesExtraLine(cast) && text.extra && (
          <PassageView
            passage={text.extra}
            script={script}
            heading={heading(primary.number === 1 ? 'All six change: 用九' : 'All six change: 用六')}
          />
        )}
      </section>

      {relating && second && (
        <section aria-labelledby={`${id}-relating`}>
          <h2 id={`${id}-relating`} className="ic-h2">
            Relating hexagram
          </h2>
          <NamePlate hexagram={relating} simplified={script.simplified} level={3} />
          <PassageView passage={second.judgment} script={script} heading={heading('Judgment')} />
          <PassageView passage={second.image} script={script} heading={heading('Image')} />
        </section>
      )}

      <section aria-labelledby={`${id}-between`}>
        <h2 id={`${id}-between`} className="ic-h2">
          {relating ? 'Between the two' : 'A still hexagram'}
        </h2>
        {relationship(cast).map((p) => (
          <p key={p} className="mt-2 max-w-reading">
            {p}
          </p>
        ))}
        <ZhuXi emphasis={zhuXiEmphasis(result)} />
        <p className="mt-3">
          Read more: <Link to={entryPath(primary)}>{primary.english} in the encyclopedia</Link>
          {relating && (
            <>
              {' '}
              and <Link to={entryPath(relating)}>{relating.english}</Link>
            </>
          )}
          .
        </p>
      </section>
      <p className="text-xs text-muted">
        Cast by {result.method === 'coins' ? 'three coins' : 'yarrow stalks'}; lines from the bottom:{' '}
        {result.lines.map((v) => `${v}${isChanging(v) ? ' (changing)' : ''}`).join(', ')}.
      </p>
    </article>
  );
}
