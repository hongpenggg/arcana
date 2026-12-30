import type { GeomanticPattern } from '../../core/types.js';

/** A figure as its points, head at the top. Decorative: the name is always given beside it. */
export function Dots({ pattern, className = '' }: { pattern: GeomanticPattern; className?: string }) {
  return (
    <svg className={`geo-dots ${className}`} viewBox="0 0 30 48" aria-hidden="true" focusable="false">
      {pattern.map((n, row) =>
        (n === 1 ? [15] : [8, 22]).map((x) => <circle key={`${row}-${x}`} cx={x} cy={6 + row * 12} r="4.2" />),
      )}
    </svg>
  );
}

export const spokenPattern = (pattern: GeomanticPattern): string =>
  `points from head to feet: ${pattern.join(', ')}`;
