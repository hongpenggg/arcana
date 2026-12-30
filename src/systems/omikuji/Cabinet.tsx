import { hanNumber } from './numerals.js';

export interface CabinetProps {
  size: number;
  number: number;
  onOpen: () => void;
}

/** The chest of numbered drawers. Only the drawer that matches the stick opens. */
export function Cabinet({ size, number, onOpen }: CabinetProps) {
  return (
    <div className="omk-cabinet">
      {Array.from({ length: size }, (_, i) => i + 1).map((n) =>
        n === number ? (
          <button key={n} type="button" className="omk-drawer omk-drawer-match" aria-label={`Open drawer ${n}`} onClick={onOpen}>
            {n}
          </button>
        ) : (
          <span key={n} className="omk-drawer" aria-hidden="true" lang="ja">
            {hanNumber(n)}
          </span>
        ),
      )}
    </div>
  );
}
