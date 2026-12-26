import type { ResultViewProps } from '../../registry.js';
import { lookup } from './engine.js';
import { OUTCOMES } from './jiaobei.js';
import { LotMeaning, LotPaper } from './LotPaper.js';
import './styles.css';

export default function KauCimResultView({ result, compact }: ResultViewProps<'kaucim'>) {
  const { collection, lot } = lookup(result);
  return (
    <div data-room="kaucim" className="kc-result">
      <LotPaper collection={collection} lot={lot} compact={compact} headingLevel={3} />
      {result.jiaobei && (
        <p>Moon blocks: {result.jiaobei.map((t) => OUTCOMES[t.outcome].chinese).join(', ')}</p>
      )}
      {compact ? <p className="kc-credit">{collection.label}</p> : <LotMeaning collection={collection} lot={lot} />}
    </div>
  );
}
