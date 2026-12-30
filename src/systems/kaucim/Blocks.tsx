import { OUTCOMES, type Throw } from './jiaobei.js';

/** The two crescent blocks as they landed. */
export function Blocks({ throwResult }: { throwResult: Throw }) {
  const info = OUTCOMES[throwResult.outcome];
  return (
    <svg className="kc-blocks" viewBox="0 0 220 90" role="img" aria-label={`Moon blocks: ${info.faces}`}>
      {throwResult.blocks.map((face, i) => (
        <g key={i} transform={i === 0 ? 'translate(8 14) rotate(-8 45 30)' : 'translate(212 14) scale(-1 1) rotate(-8 45 30)'}>
          <path d="M6 56C8 10 70-4 94 22 70 18 36 30 6 56Z" fill={face === 'flat' ? '#e9bf7d' : '#b3261c'} stroke="#f0cf85" strokeWidth="1.5" />
          {face === 'round' && <path d="M20 38C34 18 60 10 80 17" fill="none" stroke="#f08b72" strokeWidth="5" strokeLinecap="round" />}
        </g>
      ))}
    </svg>
  );
}
