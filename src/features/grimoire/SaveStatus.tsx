import { Button } from '../../ui/Button.js';
import type { SaveState } from './useAutosave.js';

const WORDS = { idle: '', unsaved: 'Not saved yet', saving: 'Saving', saved: 'Saved' } as const;

export function SaveStatus({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  if (state.status === 'failed') {
    return (
      <div role="alert" className="mt-2 rounded-md border border-muted p-3">
        <p className="font-bold">Not saved. {state.message}</p>
        <Button variant="quiet" className="mt-2" onClick={onRetry}>
          Try saving again
        </Button>
      </div>
    );
  }
  return (
    <p role="status" className="mt-1 min-h-6 text-sm text-muted">
      {WORDS[state.status]}
    </p>
  );
}
