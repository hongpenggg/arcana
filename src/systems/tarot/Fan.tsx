import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '../../ui/Button.js';
import { CardBack } from './CardFace.js';

const PACK = 78;

/** The pack fanned face down along an arc that follows the scroll. One tab stop; arrows move. */
export function Fan({
  picked,
  onPick,
}: {
  picked: ReadonlySet<number>;
  /** `byKeyboard` is set when the card was taken without a pointer. */
  onPick: (index: number, from: DOMRect, byKeyboard: boolean) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState(Math.floor(PACK / 2));

  const bend = useCallback(() => {
    const box = scroller.current;
    if (!box || !box.clientWidth) return;
    const middle = box.scrollLeft + box.clientWidth / 2;
    for (const button of buttons.current) {
      if (!button) continue;
      const d = Math.max(-1.3, Math.min(1.3, (button.offsetLeft + button.offsetWidth / 2 - middle) / (box.clientWidth / 2)));
      button.style.setProperty('--drop', `${(d * d * 34).toFixed(1)}px`);
      button.style.setProperty('--tilt', `${(d * 11).toFixed(1)}deg`);
    }
  }, []);

  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    bend();
    window.addEventListener('resize', bend);
    return () => window.removeEventListener('resize', bend);
  }, [bend]);

  const free = (from: number, step: number) => {
    for (let i = from + step; i >= 0 && i < PACK; i += step) if (!picked.has(i)) return i;
    return undefined;
  };
  // The tab stop moves off a card once it has been taken.
  const tabStop = picked.has(focus) ? (free(focus, 1) ?? free(focus, -1) ?? focus) : focus;

  // A taken card is disabled, which would drop keyboard focus on the page. Pass it to the next card instead.
  const moveOn = useRef(false);
  useEffect(() => {
    if (!moveOn.current) return;
    moveOn.current = false;
    buttons.current[tabStop]?.focus();
  }, [picked.size, tabStop]);

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, () => number | undefined> = {
      ArrowRight: () => free(tabStop, 1),
      ArrowLeft: () => free(tabStop, -1),
      Home: () => free(-1, 1),
      End: () => free(PACK, -1),
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    const to = next();
    if (to === undefined) return;
    setFocus(to);
    buttons.current[to]?.focus();
  };

  const slide = (direction: number) => {
    const box = scroller.current;
    box?.scrollBy?.({ left: direction * box.clientWidth * 0.7, behavior: 'smooth' });
  };

  return (
    <div>
      <div ref={scroller} className="tarot-fan" onScroll={bend}>
        <div className="tarot-fan-row" role="group" aria-label="The pack, face down. Use the arrow keys to move along it.">
          {Array.from({ length: PACK }, (_, i) => (
            <button
              key={i}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              className="tarot-fan-card"
              tabIndex={i === tabStop ? 0 : -1}
              disabled={picked.has(i)}
              aria-label={`Face-down card ${i + 1} of ${PACK}`}
              onKeyDown={onKeyDown}
              onFocus={() => setFocus(i)}
              onClick={(e) => {
                // A click made with Enter or Space reports no pointer presses.
                moveOn.current = e.detail === 0;
                onPick(i, e.currentTarget.getBoundingClientRect(), moveOn.current);
              }}
            >
              <CardBack />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-center gap-3">
        <Button variant="quiet" onClick={() => slide(-1)}>
          Slide left
        </Button>
        <Button variant="quiet" onClick={() => slide(1)}>
          Slide right
        </Button>
      </div>
    </div>
  );
}
