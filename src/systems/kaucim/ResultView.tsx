// STUB: wave 2 replaces this file
import type { ResultOf } from '../../core/types.js';

export default function KauCimResultView({ result }: { result: ResultOf<'kaucim'>; compact?: boolean }) {
  return <p>{result.systemId}</p>;
}
