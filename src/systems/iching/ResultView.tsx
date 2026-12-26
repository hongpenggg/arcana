// STUB: wave 2 replaces this file
import type { ResultOf } from '../../core/types.js';

export default function IChingResultView({ result }: { result: ResultOf<'iching'>; compact?: boolean }) {
  return <p>{result.systemId}</p>;
}
