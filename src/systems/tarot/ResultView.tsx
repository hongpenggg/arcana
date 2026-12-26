// STUB: wave 2 replaces this file
import type { ResultOf } from '../../core/types.js';

export default function TarotResultView({ result }: { result: ResultOf<'tarot'>; compact?: boolean }) {
  return <p>{result.systemId}</p>;
}
