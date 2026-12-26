import { CATEGORIES, RANKS } from './data.js';
import { hanNumber } from './numerals.js';
import type { Slip as SlipData } from './types.js';

export interface SlipProps {
  slip: SlipData;
  provenance: string;
  /** Verse and rank only. */
  compact?: boolean;
  /** Fold the paper open. */
  unfold?: boolean;
  headingLevel?: 2 | 3;
}

/** The long white paper slip: the one typographic object in the room. */
export function Slip({ slip, provenance, compact, unfold, headingLevel = 2 }: SlipProps) {
  const rank = RANKS[slip.rank];
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`omk-slip${unfold ? ' omk-unfold' : ''}${compact ? ' omk-slip-compact' : ''}`}>
      <div className="omk-fold">
        <Heading className="omk-number">
          <span lang="ja">第{hanNumber(slip.number)}番</span>
          <span className="omk-number-latin">Slip {slip.number}</span>
        </Heading>
        <div className="omk-head">
          <p className="omk-rank">
            <span lang="ja" className="omk-rank-kanji">
              {rank.kanji}
            </span>
            <span className="omk-rank-latin">
              {rank.romaji}, {rank.english}
            </span>
          </p>
          <div>
            <p className="omk-verse">
              {slip.verse.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <p className="omk-label">Verse by Arcana editorial</p>
          </div>
        </div>
      </div>
      {!compact && (
        <>
          <div className="omk-fold">
            <p className="omk-overall">{slip.overall}</p>
            <dl className="omk-categories">
              {CATEGORIES.map((c) => (
                <div key={c.id}>
                  <dt>
                    <span lang="ja" className="omk-term">
                      {c.kanji}
                    </span>
                    <span className="omk-reading">{c.romaji}</span>
                  </dt>
                  <dd>
                    <strong>{c.english}.</strong> {slip.advice[c.id]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="omk-fold">
            <p className="omk-prompt">{slip.prompt}</p>
            <p className="omk-label">{provenance}</p>
          </div>
        </>
      )}
    </article>
  );
}
