/** Three round coins with square holes. The inscribed face counts 3, the plain face 2. */
function Coin({ value }: { value?: number }) {
  const inscribed = value !== 2;
  return (
    <svg viewBox="0 0 100 100" className="ic-coin-face" aria-hidden="true">
      <circle cx="50" cy="50" r="47" className="ic-bronze" />
      <circle cx="50" cy="50" r="40" className="ic-rim" />
      <rect x="37" y="37" width="26" height="26" className="ic-hole" />
      <rect x="33" y="33" width="34" height="34" className="ic-rim" />
      {inscribed ? (
        <g className="ic-script" lang="zh-Hant">
          <text x="50" y="27">乾</text>
          <text x="50" y="87">元</text>
          <text x="80" y="57">亨</text>
          <text x="20" y="57">利</text>
        </g>
      ) : (
        <g className="ic-rim">
          <path d="M50 16c-8 2-12 6-12 9" />
          <path d="M50 84c8-2 12-6 12-9" />
        </g>
      )}
    </svg>
  );
}

export function Coins({ values, toss }: { values?: readonly number[]; toss: number }) {
  return (
    <div className="ic-coins">
      {[0, 1, 2].map((i) => {
        const v = values?.[i];
        return (
          // The key changes with each toss so the landing animation runs again.
          <div key={`${toss}-${i}`} className={toss ? 'ic-coin ic-landing' : 'ic-coin'}>
            <Coin value={v} />
            <span className="font-bold">{v === undefined ? ' ' : v === 3 ? 'Heads, 3' : 'Tails, 2'}</span>
          </div>
        );
      })}
    </div>
  );
}
