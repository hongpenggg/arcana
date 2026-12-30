import { Link } from 'react-router';
import type { ResultOf } from '../../core/types.js';
import { runeById, type Rune } from './data.js';
import { POSITIONS } from './engine.js';
import { Stave } from './Stave.js';
import './styles.css';

export function ModernReading({ rune, reversed = false }: { rune: Rune; reversed?: boolean }) {
  return (
    <section className="rn-modern">
      <h3>Modern reading{reversed ? ', reversed' : ''}</h3>
      <p className="rn-answer">{reversed ? rune.modern.reversed : rune.modern.upright}</p>
      <p className="text-sm">Keywords: {rune.modern.keywords}. Written for this app; not an ancient meaning.</p>
    </section>
  );
}

/** The historical layers: name, medieval poems, language and finds. Never run together with the modern one. */
export function Layers({ rune }: { rune: Rune }) {
  const poems = [
    ['Old English', rune.oldEnglish],
    ['Norwegian', rune.norwegian],
    ['Icelandic', rune.icelandic],
  ] as const;
  return (
    <div className="rn-layers">
      <section className="rn-name">
        <h3>The name</h3>
        <p>
          <span lang="gem" className="rn-proto">{rune.name}</span>, “{rune.meaning}”. Reconstructed, not found written. Transliterated{' '}
          {rune.translit}; sound: {rune.sound}.
        </p>
      </section>
      <section className="rn-poems">
        <h3>The medieval rune poems</h3>
        <dl>
          {poems.map(([language, poem]) => (
            <div key={language}>
              <dt>{poem ? `${language}, ${poem.name}` : language}</dt>
              <dd>{poem ? <q>{poem.quote}</q> : 'No stanza for this rune.'}</dd>
            </div>
          ))}
        </dl>
        {rune.oldEnglish.note && <p className="text-sm">{rune.oldEnglish.note}</p>}
        {rune.laterNote && <p className="text-sm">{rune.laterNote}</p>}
        <p className="text-xs">Translations by Bruce Dickins, 1915.</p>
      </section>
      <section className="rn-evidence">
        <h3>Language and finds</h3>
        <p>{rune.evidence}</p>
      </section>
    </div>
  );
}

export default function RunesResultView({ result, compact = false }: { result: ResultOf<'runes'>; compact?: boolean }) {
  return (
    <div data-room="runes" className="rn-result">
      <ol>
        {result.runes.map((entry, i) => {
          const rune = runeById.get(entry.runeId)!;
          const position = POSITIONS[result.method][i]!;
          return (
            <li key={entry.runeId} className="rn-fallen">
              <Stave rune={rune} reversed={entry.reversed} />
              <div className="rn-body">
                <h2 className="text-2xl">
                  {position.name}:{' '}
                  <Link className="text-link" to={`/encyclopedia/runes/${rune.id}`}>
                    {rune.name}
                  </Link>
                  {entry.reversed && ', reversed'}
                </h2>
                <p className="text-sm rn-soft">{position.description}</p>
                <ModernReading rune={rune} reversed={entry.reversed} />
                {compact ? (
                  <details className="rn-more">
                    <summary>Name, rune poems and finds</summary>
                    <Layers rune={rune} />
                  </details>
                ) : (
                  <Layers rune={rune} />
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
