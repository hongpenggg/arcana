import { Button } from './Button.js';

export function SkipAnimation({ onSkip }: { onSkip: () => void }) {
  return (
    <Button variant="quiet" onClick={onSkip}>
      Skip animation
    </Button>
  );
}
