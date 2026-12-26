import { useState } from 'react';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { hanNumber } from '../omikuji/numerals.js';
import type { Collection, Lot } from './types.js';

type Direction = 'vertical' | 'horizontal';

export interface LotPaperProps {
  collection: Collection;
  lot: Lot;
  compact?: boolean;
  headingLevel?: 2 | 3;
}

/** The printed lot: a yellow sheet in a red frame. Chinese verse reads in columns, right to left. */
export function LotPaper({ collection, lot, compact, headingLevel = 2 }: LotPaperProps) {
  const [direction, setDirection] = useState<Direction>('vertical');
  const chinese = collection.language === 'zh-Hant';
  const vertical = chinese && !compact && direction === 'vertical';
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="kc-lot">
      <article className="kc-paper">
        <Heading className="kc-paper-head">
          <span lang="zh-Hant">
            第{hanNumber(lot.number)}籤 {lot.grade}
          </span>
          <span className="kc-paper-latin">
            Lot {lot.number}, {lot.gradeEnglish}
          </span>
        </Heading>
        <div className={vertical ? 'kc-poem kc-vertical' : 'kc-poem'} lang={chinese ? 'zh-Hant' : 'en'}>
          {lot.verse.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <p className="kc-story">
          <span lang={chinese ? 'zh-Hant' : 'en'}>{lot.title}</span>
          {lot.titleEnglish && <span>{lot.titleEnglish}</span>}
        </p>
      </article>
      {chinese && !compact && (
        <div className="kc-direction">
          <SegmentedControl
            label="Reading direction"
            hideLabel
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'vertical', label: 'Columns, right to left' },
              { value: 'horizontal', label: 'Horizontal lines' },
            ]}
          />
        </div>
      )}
    </div>
  );
}

/** English beside the verse, explanation and labels. */
export function LotMeaning({ collection, lot }: { collection: Collection; lot: Lot }) {
  return (
    <div className="kc-meaning">
      {lot.translation && (
        <section>
          <h3>In English</h3>
          <p className="kc-translation">
            {lot.translation.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <p className="kc-credit">Arcana editorial translation</p>
        </section>
      )}
      <section>
        <h3>What it suggests</h3>
        <p>{lot.explanation}</p>
        {lot.counsel && <p>{lot.counsel}</p>}
        {lot.prompt && <p>{lot.prompt}</p>}
        <p className="kc-credit">Arcana editorial explanation, not a temple’s interpretation</p>
      </section>
      <p className="kc-credit">{collection.label}</p>
    </div>
  );
}
