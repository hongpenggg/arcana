import type { ResultOf } from '../../core/types.js';
import { LineReading } from './LineReading.js';
import { TableauReading } from './TableauReading.js';
import './styles.css';

export default function LenormandResultView({ result, compact }: { result: ResultOf<'lenormand'>; compact?: boolean }) {
  return (
    <div data-room="lenormand" className="room rounded-md p-4">
      {result.method === 'grand-tableau' ? (
        <TableauReading result={result} compact={compact} />
      ) : (
        <LineReading result={result} compact={compact} />
      )}
    </div>
  );
}
