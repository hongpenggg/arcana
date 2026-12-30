/** The yarrow heap as it stands: whole, or divided, counted off in fours and set aside. */
import type { Change } from './cast.js';

/** A bundle of stalks, grouped in fours; the last `remainder` stalks are picked out. */
function Bundle({ count, remainder = 0, label }: { count: number; remainder?: number; label: string }) {
  const stalks = Array.from({ length: count }, (_, i) => {
    const picked = i >= count - remainder;
    const x = 4 + i * 5 + Math.floor(i / 4) * 5 + (picked ? 6 : 0);
    const lean = ((i * 7) % 5) - 2;
    return <line key={i} x1={x} y1={6 + ((i * 3) % 4)} x2={x + lean} y2={66 - ((i * 5) % 4)} className={picked ? 'ic-picked' : undefined} />;
  });
  const width = 16 + count * 5 + Math.floor(count / 4) * 5;
  return (
    <figure className="ic-bundle">
      <svg viewBox={`0 0 ${width} 72`} width={width} height={72} aria-hidden="true">
        {stalks}
      </svg>
      <figcaption className="text-sm">{label}</figcaption>
    </figure>
  );
}

export function Stalks({ change, remaining }: { change?: Change; remaining: number }) {
  if (!change) {
    return <Bundle count={remaining} label={`${remaining} stalks in the heap`} />;
  }
  const { left, right, leftRemainder, rightRemainder, setAside } = change;
  return (
    <div className="ic-heaps">
      <Bundle count={left} remainder={leftRemainder} label={`Left heap: ${left}. Counted by fours, ${leftRemainder} over.`} />
      <Bundle count={1} remainder={1} label="One taken from the right and held apart." />
      <Bundle
        count={right - 1}
        remainder={rightRemainder}
        label={`Right heap: ${right - 1}. Counted by fours, ${rightRemainder} over.`}
      />
      <p className="w-full">
        Set aside 1 + {leftRemainder} + {rightRemainder} = <strong>{setAside}</strong>. {change.remaining} stalks remain.
      </p>
    </div>
  );
}
