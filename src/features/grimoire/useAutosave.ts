/** Debounced saving that reports honestly what has and has not reached storage. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { toStorageError } from '../../storage/errors.js';

export type SaveState =
  | { status: 'idle' | 'unsaved' | 'saving' | 'saved' }
  | { status: 'failed'; message: string };

export function useAutosave<T>(save: (value: T) => Promise<unknown>, delay = 700) {
  const [state, setState] = useState<SaveState>({ status: 'idle' });
  const saveRef = useRef(save);
  saveRef.current = save;
  const waiting = useRef<{ value: T } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const chain = useRef(Promise.resolve());

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const next = waiting.current;
    if (!next) return;
    waiting.current = null;
    setState({ status: 'saving' });
    // Saves run in order, so an older one can never overwrite a newer one.
    chain.current = chain.current.then(async () => {
      try {
        await saveRef.current(next.value);
        if (!waiting.current) setState({ status: 'saved' });
      } catch (error) {
        waiting.current ??= next;
        setState({ status: 'failed', message: toStorageError(error).message });
      }
    });
  }, []);

  const change = useCallback(
    (value: T) => {
      waiting.current = { value };
      setState({ status: 'unsaved' });
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, delay);
    },
    [delay, flush],
  );

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (waiting.current) e.preventDefault();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', warn);
      flush();
    };
  }, [flush]);

  return { state, change, flush };
}
