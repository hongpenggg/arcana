import type { SystemId } from '../../core/types.js';
import { useState, type ReactNode } from 'react';

/** The thing each tradition actually puts in your hands, drawn in that room's colours. */

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 150" className="h-full w-full overflow-visible">
      {children}
    </svg>
  );
}

/** The Moon from the Rider-Waite-Smith deck; drawn in line if the scan cannot load. */
function TarotCard() {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        src="/cards/rws/major-18.webp"
        alt="The Moon, from the Rider-Waite-Smith tarot"
        width={420}
        height={726}
        decoding="async"
        className="mx-auto h-full w-auto rounded-md object-contain"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <Svg>
      <rect x="12" y="6" width="76" height="138" rx="5" fill="#f1e7c9" />
      <rect x="17" y="11" width="66" height="128" rx="2" fill="#1b1740" stroke="#e3c27a" />
      <text x="50" y="23" textAnchor="middle" fontSize="9" fill="#e3c27a" fontFamily="Cinzel, serif">
        XVIII
      </text>
      <circle cx="50" cy="51" r="19" fill="#e3c27a" />
      <circle cx="58" cy="46" r="17" fill="#1b1740" />
      <path d="M18 92h9V74h10v18h4M82 92h-9V74H63v18h-4" fill="none" stroke="#b98cff" strokeWidth="1.5" />
      <path d="M50 124c-12-9 12-18 0-32" fill="none" stroke="#e3c27a" strokeWidth="1.5" />
      <path d="M18 118q16-8 32 0t32 0" fill="none" stroke="#b98cff" strokeWidth="1.5" />
      <text x="50" y="134" textAnchor="middle" fontSize="8.5" fill="#f1e7c9" fontFamily="Cinzel, serif">
        The Moon
      </text>
    </Svg>
  );
}

const LenormandCard = () => (
  <Svg>
    <g transform="rotate(-4 50 75)">
      <rect x="12" y="10" width="76" height="130" rx="5" fill="#f5efd9" stroke="#2a2a20" strokeWidth="1" />
      <rect x="18" y="16" width="64" height="118" rx="2" fill="none" stroke="#34543f" strokeWidth="1.5" />
      <text x="50" y="35" textAnchor="middle" fontSize="14" fill="#2a2a20" fontFamily="Georgia, serif">
        33
      </text>
      <g fill="none" stroke="#34543f" strokeWidth="4" strokeLinecap="round">
        <circle cx="50" cy="60" r="12" />
        <path d="M50 72v40M50 100h12M50 112h9" />
      </g>
      <text x="50" y="128" textAnchor="middle" fontSize="11" fill="#2a2a20" fontFamily="Georgia, serif">
        The Key
      </text>
    </g>
  </Svg>
);

/** Hexagram 11: three whole lines below three broken ones. */
const Hexagram = () => (
  <Svg>
    <rect x="8" y="14" width="84" height="122" fill="#f3f1e9" />
    {[0, 1, 2, 3, 4, 5].map((row) =>
      row < 3 ? (
        <g key={row} fill="#15171a">
          <rect x="20" y={31 + row * 16} width="25" height="8" />
          <rect x="55" y={31 + row * 16} width="25" height="8" />
        </g>
      ) : (
        <rect key={row} x="20" y={31 + row * 16} width="60" height="8" fill="#15171a" />
      ),
    )}
    <rect x="70" y="122" width="10" height="10" fill="#9c2519" />
  </Svg>
);

const Slip = () => (
  <Svg>
    <path d="M24 8h52v120l-12 14H24z" fill="#fbf7ec" />
    <path d="M76 128H64v14z" fill="#d8cbb2" />
    <path d="M24 50h52M24 100h52" stroke="#d8cbb2" strokeWidth="1" strokeDasharray="3 3" />
    <rect x="32" y="16" width="36" height="26" fill="none" stroke="#a92d1c" strokeWidth="2" />
    <text fill="#1f1a17" fontSize="13" fontFamily="'Hiragino Mincho ProN', 'Yu Mincho', serif" textAnchor="middle" lang="ja">
      {['お', 'み', 'く', 'じ'].map((c, i) => (
        <tspan key={c} x="50" y={66 + i * 17}>
          {c}
        </tspan>
      ))}
    </text>
  </Svg>
);

/** A tall bamboo cylinder of thin flat lots, one worked higher than the rest. */
const Sticks = () => (
  <Svg>
    {[36, 40, 44, 48, 52, 56, 60, 64].map((x, i) => {
      const risen = x === 52;
      const top = risen ? 6 : [38, 32, 41, 34, 6, 30, 39, 35][i]!;
      return (
        <g key={x} transform={`rotate(${(x - 50) * 0.35} ${x} 120)`}>
          <rect x={x - 1.6} y={top} width="3.2" height={120 - top} fill={risen ? '#f0d9a0' : '#cfae6e'} />
          {risen && <rect x={x - 1.6} y={top} width="3.2" height="8" fill="#b3261c" />}
        </g>
      );
    })}
    <path d="M32 58h36v86a18 4 0 0 1-36 0z" fill="#a9803f" />
    <ellipse cx="50" cy="58" rx="18" ry="3.5" fill="none" stroke="#d9b97a" strokeWidth="2" />
    <path d="M38 63v82M62 63v82" stroke="#8a652d" strokeWidth="1" />
    <path d="M32 76q18 4 36 0M32 130q18 4 36 0" fill="none" stroke="#5a3d17" strokeWidth="2.5" />
    <rect x="43" y="84" width="14" height="38" fill="#7a1b17" />
    <text x="50" y="108" textAnchor="middle" fontSize="12" fill="#f0d9a0" fontFamily="'Songti TC', serif" lang="zh-Hant">
      籤
    </text>
  </Svg>
);

/** Fortuna Major, head to feet: two, two, one, one. */
const Figure = () => (
  <Svg>
    <path d="M6 24q44-12 88 0v102q-44 12-88 0z" fill="#dfc491" />
    <g fill="#2a1c0d">
      {[
        [38, 46],
        [62, 46],
        [38, 66],
        [62, 66],
        [50, 86],
        [50, 106],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />
      ))}
    </g>
  </Svg>
);

/** A cut stave carved with fehu. */
const Stave = () => (
  <Svg>
    <path d="M31 12l32-6 6 132-33 6z" fill="#b98a55" />
    <path d="M63 6l9 7 5 118-8 7z" fill="#7c5732" />
    <path d="M38 24q4 50-1 106M58 18q-3 60 3 108" stroke="#9a7043" strokeWidth="1" fill="none" />
    <path d="M44 48v60M44 66l18-18M44 84l18-18" stroke="#2b1a0c" strokeWidth="5" strokeLinecap="round" fill="none" />
  </Svg>
);

export function DoorObject({ system }: { system: SystemId }) {
  switch (system) {
    case 'tarot':
      return <TarotCard />;
    case 'lenormand':
      return <LenormandCard />;
    case 'iching':
      return <Hexagram />;
    case 'omikuji':
      return <Slip />;
    case 'kaucim':
      return <Sticks />;
    case 'geomancy':
      return <Figure />;
    case 'runes':
      return <Stave />;
  }
}
