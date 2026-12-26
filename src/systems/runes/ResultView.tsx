// STUB: wave 2 replaces this file
import type { ResultOf } from '../../core/types.js';

export default function RunesResultView({ result }: { result: ResultOf<'runes'>; compact?: boolean }) {
  return <p>{result.systemId}</p>;
}
