import type { SystemId } from '../../core/types.js';
import { CardImage } from '../../ui/CardImage.js';

/** The thing each tradition actually puts in your hands, drawn in that room's colours. */

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 150" className="h-full w-full overflow-visible">
      {children}
    </svg>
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

const Sticks = () => (
  <Svg>
    {[
      [31, 34, -13],
      [40, 28, -7],
      [50, 6, -1],
      [58, 32, 6],
      [67, 38, 13],
    ].map(([x, y, turn]) => (
      <g key={x} transform={`rotate(${turn} ${x} 90)`}>
        <rect x={x! - 3.5} y={y} width="7" height="70" rx="2" fill="#d9b97a" />
        <rect x={x! - 3.5} y={y} width="7" height="12" rx="2" fill="#b3261c" />
      </g>
    ))}
    <path d="M22 68h56l-4 74H26z" fill="#7a1b17" stroke="#e2b24e" strokeWidth="1.5" />
    <path d="M23 80h54M25 130h50" stroke="#e2b24e" strokeWidth="3" />
    <text x="50" y="113" textAnchor="middle" fontSize="22" fill="#e2b24e" fontFamily="'Songti TC', serif" lang="zh-Hant">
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
      return (
        <CardImage
          src="/cards/rws/major-18.webp"
          alt="The Moon, from the Rider-Waite-Smith tarot"
          fallbackLabel="The Moon"
          loading="eager"
          className="mx-auto h-full w-auto rounded-md object-contain"
        />
      );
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
