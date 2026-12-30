import type { ResultViewProps } from '../../registry.js';
import { lookup } from './engine.js';
import { Slip } from './Slip.js';
import './styles.css';

export default function OmikujiResultView({ result, compact }: ResultViewProps<'omikuji'>) {
  const { collection, slip } = lookup(result);
  return (
    <div data-room="omikuji" className="omk-result">
      <Slip slip={slip} provenance={collection.provenance} compact={compact} headingLevel={3} />
    </div>
  );
}
