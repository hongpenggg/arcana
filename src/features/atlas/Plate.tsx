/** Original line drawings, one per researched entry, drawn on a 100 by 100 field. */
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rays = (x: number, y: number, inner: number, outer: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const at = (r: number) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
    return `M${at(inner)}L${at(outer)}`;
  }).join('');
const star = (x: number, y: number, outer: number, inner: number, points: number) =>
  'M' +
  Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join('L') +
  'z';

export const DRAWINGS: Record<string, string> = {
  sun: circle(50, 50, 18) + circle(50, 50, 14) + rays(50, 50, 23, 40, 16),
  moon: 'M62 14A37 37 0 1 0 62 86A30 36 0 0 1 62 14zM30 40q4 10 0 20M24 46v8',
  star: star(50, 50, 38, 13, 8) + circle(50, 50, 5) + star(18, 18, 6, 2, 4) + star(83, 78, 6, 2, 4),
  fire: 'M50 12C58 30 74 40 72 60C70 76 61 84 50 84C39 84 28 76 28 62C28 50 36 46 38 36C44 44 44 48 46 50C52 40 46 28 50 12zM50 84C43 82 40 76 42 68C45 60 50 58 50 50C58 62 62 66 60 74C58 81 55 83 50 84zM24 90h52',
  cloud: 'M24 66C12 66 12 48 26 48C24 32 46 26 52 40C60 28 78 34 76 48C90 46 92 66 76 66zM30 76h34M40 84h30',
  angel: circle(50, 22, 8) + 'M50 32L36 82h28zM46 38C30 20 14 26 8 46C18 40 22 46 20 54C28 46 32 50 31 60C36 50 40 46 46 44M54 38C70 20 86 26 92 46C82 40 78 46 80 54C72 46 68 50 69 60C64 50 60 46 54 44M41 9h18',
  water: [30, 46, 62, 78].map((y) => `M10 ${y}q10-10 20 0t20 0t20 0t20 0`).join(''),
  mountain: 'M6 82L38 26L52 50L66 34L94 82zM29 42l6 6l4-5l6 7M58 44l6 4l8-3M14 90h72',
  tree: 'M50 92V48M50 66L34 52M50 58L66 44M50 48L38 34M50 48L60 32M50 48V24M50 92q-8-2-18 4M50 92q8-2 18 4' + circle(34, 46, 9) + circle(68, 38, 9) + circle(38, 26, 9) + circle(62, 24, 9) + circle(50, 16, 9),
  rose: circle(50, 36, 24) + 'M50 36c4-4 9 0 6 5c-4 7-15 4-14-5c1-11 18-15 24-3c6 14-8 27-22 22c-12-4-16-18-10-26M50 60v34M50 76c-10-12-20-8-22-4c6 8 16 8 22 4M50 84c8-10 18-8 20-4c-5 7-14 8-20 4',
  lily: 'M50 56C42 40 42 24 50 10C58 24 58 40 50 56zM50 56C36 50 20 34 20 22C36 24 48 38 50 56zM50 56C64 50 80 34 80 22C64 24 52 38 50 56zM50 56v38M50 80c-14-2-22-10-24-22c12 2 22 10 24 22M45 34l-4-8M55 34l4-8',
  garden: 'M10 86h80M16 86V60M84 86V60M16 68h68M30 86V68M70 86V68M50 86V68' + circle(50, 32, 14) + circle(26, 44, 8) + circle(74, 44, 8) + 'M50 46v22M26 52v16M74 52v16',
  serpent: 'M70 16c12 0 16 14 4 18c-14 4-40-4-48 10c-8 16 40 12 40 28c0 16-36 18-50 10c8 2 36 4 38-8c2-12-42-10-40-30c2-22 38-16 46-22c-2-4 4-6 10-6zM72 23h.5M82 22l8-3M82 22l7 4',
  bird: 'M16 56c10-4 18-20 34-18c4-12 20-14 26-4l14 4l-14 6c0 18-14 30-32 28c-12-2-18-8-28-16zM34 52c10-2 22 4 30 12c-14 6-24 2-30-12zM68 34h.5M46 72l-4 16M56 70l2 18M34 88h32',
  horse: 'M28 90c0-22 6-34 18-42c-8 2-16 10-24 8c-6-2-4-10 2-14l20-20l2-12l8 10c18 2 28 20 26 40c-2 12-2 20 2 30zM46 24h.5M58 18c10 6 18 20 14 40M26 48l4-3',
  lion: circle(50, 50, 18) + star(50, 50, 40, 30, 14) + 'M42 45h.5M58 45h.5M46 54h8l-4 5zM50 59v4M50 63q-6 6-10 1M50 63q6 6 10 1',
  dog: 'M22 88V58c0-10 8-16 18-18l8-24l6 14c10 0 16 6 18 14l14 6l-4 10l-18 2c-6 4-8 10-8 16v10zM52 34l-10 20M62 42h.5M22 70c-12-2-14-14-8-22',
  fish: 'M12 50c14-24 46-28 62 0c-16 28-48 24-62 0zM74 50l18-18c-4 12-4 24 0 36zM28 44h.5M40 36c6 8 6 20 0 28M50 40c4 6 4 14 0 20',
  cup: 'M24 18h52c0 24-10 36-26 36S24 42 24 18zM50 54v24M28 84h44l-8-6H36zM26 26h48M42 66h16',
  wand: 'M34 92L62 10M40 94L68 12M62 10q3-4 6 2M55 30c-12-2-18-10-18-16c10 0 18 6 18 16M49 50c12-2 20 2 22 10c-10 4-18 0-22-10M42 70c-10 0-16-6-16-12c9-1 15 4 16 12',
  sword: 'M50 6l7 12v50H43V18zM50 18v48M28 68h44v7H28zM45 75v13h10V75' + circle(50, 92, 4),
  coin: circle(50, 50, 38) + circle(50, 50, 31) + 'M41 41h18v18H41z' + rays(50, 50, 21, 27, 8),
  crown: 'M18 74L12 32l22 20l16-32l16 32l22-20l-6 42zM18 74h64v10H18z' + circle(12, 28, 4) + circle(50, 15, 4) + circle(88, 28, 4),
  key: circle(30, 34, 18) + circle(30, 34, 8) + 'M43 47l39 39M70 74l10-10M78 82l10-10M48 46l-6 6',
  ring: circle(50, 60, 30) + circle(50, 60, 23) + 'M38 32l12-20l12 20l-12 8zM38 32h24',
  book: 'M50 28C38 18 22 18 10 22v56c12-4 28-4 40 6c12-10 28-10 40-6V22c-12-4-28-4-40 6zM50 28v56M18 34q12-3 24 3M18 46q12-3 24 3M18 58q12-3 24 3M58 37q12-6 24-3M58 49q12-6 24-3M58 61q12-6 24-3',
  ship: 'M10 66h80c-6 14-16 20-30 20H38c-14 0-22-8-28-20zM50 66V10M50 14c22 8 28 26 26 42H50zM46 22c-18 8-24 22-24 34h24zM50 10l12 4l-12 4M8 94q10-6 21 0t21 0t21 0t21 0',
  anchor: circle(50, 16, 8) + 'M50 24v66M32 36h36M14 60c2 20 18 30 36 30s34-10 36-30M14 60l-6 10M14 60l12 6M86 60l6 10M86 60l-12 6',
  cross: 'M43 8h14v24h23v14H57v46H43V46H20V32h23z',
  wheel: circle(50, 50, 38) + circle(50, 50, 32) + circle(50, 50, 7) + rays(50, 50, 7, 32, 8),
  heart: 'M50 86C20 66 10 50 12 34C15 14 42 12 50 32C58 12 85 14 88 34C90 50 80 66 50 86zM22 34c1-7 6-11 12-11',
  hand: 'M34 92V68L18 50c-4-6 3-11 8-6l10 10V20c0-8 10-8 10 0v26V12c0-8 10-8 10 0v34V16c0-8 10-8 10 0v34V28c0-8 10-8 10 0v36c0 12-4 18-10 24v4zM34 84h32',
  crossroads: 'M40 94V62L8 38M60 94V62l32-24M22 24l28 20l28-20M50 94V76M50 66v-6M44 30V10h24l6 6l-6 6H44',
  door: 'M24 92V40c0-18 12-30 26-30s26 12 26 30v52M30 92V42c0-14 9-24 20-24s20 10 20 24v50M50 18v74M14 92h72' + circle(44, 58, 2.5) + circle(56, 58, 2.5),
  house: 'M12 48L50 14l38 34M20 42v48h60V42M42 90V66h16v24M27 54h10v10H27zM63 54h10v10H63zM66 28V16h9v21',
  tower: 'M32 92l4-66h28l4 66zM30 26V10h8v6h8v-6h8v6h8v-6h8v16zM46 44v-8a4 4 0 0 1 8 0v8zM44 92V78a6 6 0 0 1 12 0v14M34 58h32M18 92h64',
  circle: 'M58 12C30 6 8 28 12 54c4 26 30 40 54 32c22-8 28-34 18-52c-3-6-8-11-13-14M62 14c-4-1-8-2-12-2',
  numbers: circle(50, 20, 5) + circle(40, 40, 5) + circle(60, 40, 5) + circle(30, 60, 5) + circle(50, 60, 5) + circle(70, 60, 5) + circle(20, 80, 5) + circle(40, 80, 5) + circle(60, 80, 5) + circle(80, 80, 5),
};

export function Plate({ slug, className = '', label }: { slug: string; className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`atlas-plate ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <path d={DRAWINGS[slug] ?? ''} />
    </svg>
  );
}
