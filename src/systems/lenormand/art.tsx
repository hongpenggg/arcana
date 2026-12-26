/**
 * Original Arcana artwork: 36 vignettes in one engraved manner, a single ink and one
 * tint. Classes len-t, len-p and len-k (styles.css) fill with the tint, the card paper and ink.
 */
import type { ReactNode } from 'react';

const INK = '#2a2a20';
const TINT = '#c8a45a';

/** Ground with short engraved strokes, shared by the standing subjects. */
const ground = (
  <path d="M8 98H92M14 102h16M38 103h24M70 102h14M24 106h12M58 107h20" strokeWidth="1" />
);

const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const ART: ReactNode[] = [
  /* 1 Rider */ <>
    {ground}
    <path className="len-t" d="M22 62q6-14 26-12l14 1q6-8 10-22l6-6 1 8 8 12-6 4-7-5q-1 16-9 24-18 6-35 1z" />
    <path d="M30 66l-10 14 3 16M38 68l2 14-7 15M62 66l10 10 12 4M56 68l4 14-2 15M22 62q-12 2-14 18 6-8 14-8" />
    <circle className="len-p" cx="50" cy="20" r="6" />
    <path className="len-k" d="M42 16h16l-3-7h-9z" />
    <path className="len-p" d="M45 27l12 2 3 16 8 4-3 4-13-4-2 14-7-1-1-16z" />
    <path d="M56 33l15 4M75 24v.5M34 56q12 6 26 1" />
  </>,
  /* 2 Clover */ <>
    {ground}
    <path d="M50 56q4 24-4 40" strokeWidth="3" />
    <g className="len-t">
      <path d="M50 54C38 50 22 38 30 28c6-6 16-2 20 6 4-8 14-12 20-6 8 10-8 22-20 26z" />
      <path d="M48 56C44 68 32 82 23 73c-6-6-1-16 7-18-8-4-11-14-5-19 9-8 21 9 23 20z" />
      <path d="M52 56c4 12 16 26 25 17 6-6 1-16-7-18 8-4 11-14 5-19-9-8-21 9-23 20z" />
    </g>
    <path d="M50 52V34M46 57L29 67M54 57l17 10M22 96q2-14 8-18M78 96q-3-12-9-16" />
  </>,
  /* 3 Ship */ <>
    <path className="len-t" d="M16 70h70l-9 18H28z" />
    <path d="M50 70V10M30 70V28M72 70V34M16 70l-8-8M50 12l28 54M50 12L14 64" strokeWidth="1.2" />
    <path className="len-p" d="M50 16q22 8 20 30H50zM50 22q-18 8-18 30h18zM72 40q13 6 11 22H72z" />
    <path className="len-k" d="M50 10l13 3-13 5z" />
    <path d="M24 76h56M34 82h4M46 82h4M58 82h4M4 92q8-6 16 0t16 0 16 0 16 0 16 0 12 0M10 101q8-5 16 0t16 0 16 0 16 0 14 0" />
  </>,
  /* 4 House */ <>
    {ground}
    <path className="len-p" d="M22 52h56v46H22z" />
    <path className="len-t" d="M14 54L50 20l36 34z" />
    <path d="M64 33V20h9v22M69 16q6-4 2-8M28 46h44M36 39h28" />
    <path className="len-k" d="M44 76q6-7 12 0v22H44z" />
    <path d="M28 62h11v12H28zM61 62h11v12H61zM33.5 62v12M28 68h11M66.5 62v12M61 68h11" />
  </>,
  /* 5 Tree */ <>
    {ground}
    <path className="len-t" d="M46 98q4-24 0-40h9q-3 18 1 40l14 3-20-2-18 2z" />
    <path className="len-t" d="M50 62C34 70 14 58 22 45 9 36 20 18 36 23c3-17 29-17 32 0 16-5 27 15 13 23 9 13-12 26-31 16z" />
    <path d="M50 60V36M50 50L36 38M50 44l14-10M28 42q5 4 10 0M58 24q5 4 10 0M62 50q5 4 10 0M40 26q5-4 9 0" />
  </>,
  /* 6 Clouds */ <>
    <path className="len-t" d="M20 52C6 52 6 34 20 33c0-16 24-20 30-7 12-10 30 1 25 14 17-3 22 20 4 21H24z" />
    <path className="len-p" d="M34 80c-13 0-13-17 0-18 1-13 21-15 26-4 11-7 25 3 19 13 12 1 10 11-2 11z" />
    <path d="M24 46h22M30 52h30M52 40h16M44 72h20M38 90l-5 10M54 88l-5 12M70 90l-5 10M22 24q8-12 20-10" />
  </>,
  /* 7 Snake */ <>
    {ground}
    <path d="M64 18C28 14 20 40 48 48s30 26 2 32-30 18-2 18 36-4 40-10" strokeWidth="11" />
    <path d="M64 18C28 14 20 40 48 48s30 26 2 32-30 18-2 18 36-4 40-10" stroke={TINT} strokeWidth="7" />
    <path className="len-t" d="M62 11q18-3 22 9-8 10-22 4z" />
    <path d="M84 20l8 1 4-4M92 21l4 4M36 30l8 3M44 45l3-8M58 54l-6 6M62 68l-9-2M36 84l5 7" />
    <circle className="len-k" cx="74" cy="17" r="1.8" />
  </>,
  /* 8 Coffin */ <>
    {ground}
    <path className="len-t" d="M36 8h28l14 26-12 62H34L22 34z" />
    <path d="M40 14h20l11 21-10 55H39L29 35zM50 32v36M40 43h20" strokeWidth="2.2" />
    <path d="M26 40l8 48M74 40l-8 48" strokeWidth="1" />
    <circle className="len-k" cx="50" cy="20" r="1.8" />
    <circle className="len-k" cx="50" cy="82" r="1.8" />
  </>,
  /* 9 Bouquet */ <>
    <path d="M50 74L32 40M50 74L50 30M50 74l20-34M50 74L40 34M50 74l12-38" />
    <g className="len-t">
      <circle cx="31" cy="36" r="10" />
      <circle cx="52" cy="22" r="11" />
      <circle cx="72" cy="38" r="10" />
    </g>
    <g className="len-p">
      <circle cx="31" cy="36" r="3.5" />
      <circle cx="52" cy="22" r="4" />
      <circle cx="72" cy="38" r="3.5" />
    </g>
    <path className="len-p" d="M26 46q14 0 16 14-15 1-16-14zM76 50q-14-1-17 13 15 2 17-13zM40 48q10 0 10 12-10-2-10-12z" />
    <path className="len-t" d="M36 64l14 38 14-38q-14 8-28 0z" />
    <path d="M42 80q8 4 16 0M44 80q-12 6-10 18M56 80q12 6 10 18" />
  </>,
  /* 10 Scythe */ <>
    {ground}
    <path d="M70 98L42 14" strokeWidth="5" />
    <path d="M70 98L42 14" stroke={TINT} strokeWidth="2" />
    <path className="len-p" d="M44 16C30 4 8 14 6 42c12-18 26-20 40-18z" />
    <path d="M12 34q10-14 28-14M54 46l10-4M62 70l9-4" />
    <path d="M14 98q2-18-4-28M22 98q0-20 4-32M30 98q2-16 10-24M84 98q-1-14 6-22" />
    <path className="len-t" d="M26 66q-6-8 0-14 6 8 0 14zM10 70q-7-6-4-13 8 4 4 13z" />
  </>,
  /* 11 Whip */ <>
    {ground}
    <path d="M24 94L50 50" strokeWidth="6" />
    <path d="M24 94L50 50" stroke={TINT} strokeWidth="3" />
    <path d="M50 50C52 30 62 16 80 8M50 50C58 34 72 26 90 26M50 50c10-12 26-10 38 2M50 50C46 30 50 18 58 8M50 50c14-6 24 6 26 20M50 50c4-18 18-32 34-30" />
    <path className="len-k" d="M43 57l8-9 6 4-7 10z" />
    <path d="M76 9l8-3M86 26l8 1M86 51l5 5M76 68l0 7M12 40q8-2 12-10M18 52q8 0 14-6" />
  </>,
  /* 12 Birds */ <>
    <path d="M6 82Q50 70 96 62M28 77l-10 12M70 68l12 12" strokeWidth="3" />
    <path className="len-t" d="M20 56q2-18 20-18 8-10 16-2l8 1-7 5q2 20-17 26-12 2-18-6L6 70z" />
    <path className="len-p" d="M26 54q10-6 22 2-10 10-22-2z" />
    <path className="len-t" d="M84 38q-2-16-18-16-8-8-15-1l-8 2 8 4q0 18 15 23 11 2 15-5l16 6z" />
    <path className="len-p" d="M76 36q-9-5-19 2 9 9 19-2z" />
    <circle className="len-k" cx="50" cy="38" r="2" />
    <circle className="len-k" cx="56" cy="23" r="2" />
    <path d="M36 65v10M44 63v11M62 46v22M70 46v20M14 22q6-6 10 0M84 90q4-5 8 0" />
  </>,
  /* 13 Child */ <>
    {ground}
    <circle className="len-p" cx="46" cy="26" r="12" />
    <path className="len-k" d="M34 25q0-16 14-15 12 1 11 13-8-8-13-8-4 8-12 10z" />
    <path className="len-t" d="M40 39h12l12 36H28z" />
    <path d="M41 44L24 58M51 44l15 10 6-10M40 75l-3 22-7 1M52 75l4 22 8 1M43 31q3 2 6 0M32 68h28" />
    <circle className="len-t" cx="76" cy="36" r="9" />
    <path d="M67 36h18M76 27q-6 9 0 18M76 27q6 9 0 18M72 44v2" />
  </>,
  /* 14 Fox */ <>
    {ground}
    <path className="len-t" d="M58 66q28-6 30 14 2 18-22 17 14-8 8-15-6-6-16-2z" />
    <path className="len-p" d="M76 96q12-4 12-14-9 2-12 14z" />
    <path className="len-t" d="M34 46q-4 22 0 50h10l3-18 6 18h14q8-30-14-46z" />
    <path className="len-t" d="M18 22l8 14 14 0 10-16 2 22-14 20-6 2-18-14z" />
    <path className="len-p" d="M20 50l12 4 6 12-7-1zM35 64q2 16 7 22 6-12 3-24z" />
    <circle className="len-k" cx="31" cy="46" r="2" />
    <circle className="len-k" cx="15" cy="51" r="3" />
    <path d="M44 42l5-4" />
  </>,
  /* 15 Bear */ <>
    {ground}
    <path className="len-t" d="M14 90q-6-36 24-44 2-14 14-18-4-12 6-10l6 4q8-2 12 4 2-10 9-6 5 5-2 12 4 8 2 14l9 6q2 10-12 10l-8-2q-2 8-4 14l4 24H60l-4-18q-12 6-22 0l-6 18H16l4-14z" />
    <path d="M64 46q-12 2-16 14M30 62q-6 8-4 18M76 56q4 2 10 0M40 70q8 4 16 0M62 90h6M22 90h5" />
    <circle className="len-k" cx="74" cy="39" r="2" />
    <circle className="len-k" cx="92" cy="51" r="2.5" />
  </>,
  /* 16 Stars */ <>
    <path className="len-t" d={star(50, 36, 30)} />
    <path className="len-p" d={star(50, 36, 13)} />
    <path className="len-t" d={`${star(19, 72, 14)}${star(79, 76, 16)}${star(48, 90, 10)}${star(86, 18, 10)}${star(14, 20, 8)}`} />
    <path d="M32 18l5 5M68 18l-5 5M32 54l5-5M68 54l-5-5M32 98h.5M64 62h.5M10 48h.5M92 48h.5" />
  </>,
  /* 17 Stork */ <>
    {ground}
    <path className="len-p" d="M24 58q4-18 30-14 2-14 10-22 2-12 12-10 9 3 5 11-10 4-8 14 4 24-19 28-18 3-30-7z" />
    <path className="len-k" d="M24 58L6 72l24-4q14 4 26-4-18 2-32-6z" />
    <path className="len-t" d="M80 16l18 14-19-8z" />
    <path d="M42 70l-4 16 6 12M54 68l6 14-10 16M34 98h16M50 98h16M34 52q12 8 28 2" />
    <circle className="len-k" cx="74" cy="17" r="1.8" />
  </>,
  /* 18 Dog */ <>
    {ground}
    <path className="len-t" d="M36 98q-8-28 10-46l2-16q0-16 18-16l10 8 14 4q2 12-12 12l-8 1q-2 10-4 17l2 36h-9l-3-24q-4 8-10 10l8 14z" />
    <path className="len-k" d="M52 22q-10 6-8 22 8 2 11-8z" />
    <path d="M37 86Q18 92 16 68M62 46q-6 6-14 4M56 70q-10 2-12 14M78 36q-6 4-12 2" />
    <circle className="len-k" cx="68" cy="29" r="2" />
    <circle className="len-k" cx="89" cy="33" r="3" />
    <path d="M52 49l14 2" strokeWidth="4" />
  </>,
  /* 19 Tower */ <>
    {ground}
    <path className="len-t" d="M32 98l4-72h28l4 72z" />
    <path className="len-p" d="M30 26V12h8v6h8v-6h8v6h8v-6h8v14z" />
    <path className="len-k" d="M45 98V84q5-8 10 0v14zM46 44q4-7 8 0v10h-8zM46 68q4-7 8 0v8h-8z" />
    <path d="M37 36h9M56 36h7M36 58h8M58 62h7M35 80h7M60 86h7M36 26h28M50 12V2l12 4-12 4" />
  </>,
  /* 20 Garden */ <>
    <path className="len-t" d="M10 62q-8-34 14-40 22 4 14 40zM90 62q8-34-14-40-22 4-14 40z" />
    <path d="M24 30v42M76 30v42M24 44l-7-8M24 52l7-8M76 44l7-8M76 52l-7-8" />
    <path d="M50 70V36M50 36q-14 0-14 18M50 36q14 0 14 18M50 36q-6-14-14-4M50 36q6-14 14-4" />
    <path className="len-p" d="M32 62h36l-6 10H38z" />
    <path className="len-t" d="M20 74h60l-6 14H26z" />
    <path d="M28 80q5 4 10 0t12 0 12 0 10 0M6 98l20-10M94 98L74 88M38 88l-8 18M62 88l8 18" />
  </>,
  /* 21 Mountain */ <>
    {ground}
    <path className="len-t" d="M4 98L42 24l14 24 10-14 30 64z" />
    <path className="len-p" d="M42 24L30 48l8-4 5 8 6-7 7 3zM66 34l-9 13 7-2 5 6 6-4z" />
    <path d="M22 76l10-12M16 90l20-26M34 96l20-34M50 98l16-26M70 90l-8-16M82 96l-12-24M80 20q6-6 12 0" />
  </>,
  /* 22 Crossroads */ <>
    <path className="len-t" d="M34 108q6-30 14-46L8 24l12-6 34 34 26-36 14 8-30 38q-2 20 6 46z" />
    <path d="M50 60V20" strokeWidth="3.5" />
    <path className="len-p" d="M50 20H28l-7 6 7 6h22zM52 34h22l7 6-7 6H52z" />
    <path d="M32 26h12M58 40h12M46 70l2 8M50 86v10M12 62q6-8 12 0M76 72q6-8 12 0M10 90h14M80 94h12" />
  </>,
  /* 23 Mice */ <>
    {ground}
    <path className="len-t" d="M20 56q2-20 30-18 16 0 24 12l18 10q-6 8-18 7-12 6-32 4-20 0-22-15z" />
    <circle className="len-p" cx="60" cy="40" r="9" />
    <circle className="len-k" cx="78" cy="54" r="2" />
    <path d="M20 56q-16 4-8 18M82 62l14 2M80 64l12 8M38 71v6h8M62 70l2 7h8" />
    <path className="len-t" d="M84 94q-2-16-22-14-16 1-22 9l-14 6q6 6 16 4 26 5 42-5z" />
    <circle className="len-p" cx="52" cy="80" r="6.5" />
    <circle className="len-k" cx="38" cy="90" r="1.6" />
    <path d="M84 94q14-2 10-16M28 94l-12-1M30 97l-11 5" />
  </>,
  /* 24 Heart */ <>
    <path className="len-t" d="M50 92C22 72 8 56 10 38c2-22 30-28 40-8 10-20 38-14 40 8 2 18-12 34-40 54z" />
    <path d="M20 36q2-12 14-13M22 56l14 16M18 46l22 26M76 62L62 74M82 52L66 70" />
    <path d="M50 20V8M38 22l-6-10M62 22l6-10" />
  </>,
  /* 25 Ring */ <>
    <path className="len-t" d="M50 34c-24 0-38 16-38 32s14 32 38 32 38-16 38-32-14-32-38-32zm0 12c17 0 27 10 27 20S67 86 50 86 23 76 23 66s10-20 27-20z" fillRule="evenodd" />
    <path className="len-p" d="M38 26l6-12h12l6 12-12 16z" />
    <path d="M38 26h24M44 14l6 28 6-28M32 20l-8-6M68 20l8-6M50 8V2M18 66q0 16 18 24M82 62q0-12-12-18" />
  </>,
  /* 26 Book */ <>
    {ground}
    <path className="len-t" d="M22 16h48v74H22z" />
    <path className="len-p" d="M70 16l10 6v74l-10-6zM22 90l10 6h48l-10-6z" />
    <path d="M30 16v74M74 24v66M77 26v66M36 24h28v56H36zM50 36l10 16-10 16-10-16z" />
    <path className="len-k" d="M66 46h12v12H66z" />
  </>,
  /* 27 Letter */ <>
    <path className="len-p" d="M10 30h80v54H10z" />
    <path d="M10 30l40 34 40-34M10 84l30-28M90 84L60 56" />
    <circle className="len-t" cx="50" cy="66" r="10" />
    <circle cx="50" cy="66" r="4" />
    <path d="M18 20h24M26 12h30M68 96h20M56 104h24" />
  </>,
  /* 28 Man */ <>
    {ground}
    <circle className="len-p" cx="50" cy="32" r="12" />
    <path className="len-k" d="M36 22h28v3H36zM40 22l2-18h16l2 18z" />
    <path className="len-t" d="M38 46h24l8 36h-9l2 16H37l2-16h-9z" />
    <path className="len-p" d="M43 46l7 22 7-22z" />
    <path d="M50 50v18M44 82v16M56 82v16M38 50L26 74M62 50l10 24M76 70v28M45 36q5 3 10 0" />
  </>,
  /* 29 Woman */ <>
    {ground}
    <circle className="len-p" cx="50" cy="24" r="12" />
    <path className="len-k" d="M37 26q-3-20 13-20t13 20l-5-9q-10 2-16-1z" />
    <circle className="len-k" cx="64" cy="14" r="6" />
    <path className="len-t" d="M42 37h16l-3 22 23 39H22l23-39z" />
    <path d="M43 41L30 62l14 6M57 41l13 21-14 6M45 59h10M40 70l-8 28M60 70l8 28M50 66v32M45 29q5 3 10 0" />
  </>,
  /* 30 Lilies */ <>
    {ground}
    <path d="M50 98V40M50 98Q40 70 26 56M50 98q10-28 24-38" />
    <path className="len-p" d="M50 44q-18-10-14-32 10 6 14 16 4-10 14-16 4 22-14 32z" />
    <path className="len-p" d="M26 58q-20 0-22-22 12 0 20 10-2-12 6-20 10 16-4 32zM74 62q20 0 22-22-12 0-20 10 2-12-6-20-10 16 4 32z" />
    <path d="M50 28v-14M46 30l-4-12M54 30l4-12M26 52l-8-10M74 56l8-10" />
    <path className="len-t" d="M50 92q-22-4-28-22 20 2 28 22zM50 88q20-2 26-20-20 2-26 20z" />
  </>,
  /* 31 Sun */ <>
    <path className="len-t" d="M50 4l6 24 16-18-6 24 24-6-18 16 24 8-24 6 18 18-24-7 7 25-17-18-6 24-6-24-17 18 7-25-24 7 18-18-24-6 24-8-18-16 24 6-6-24 16 18z" />
    <circle className="len-p" cx="50" cy="52" r="22" />
    <path d="M39 47q4-4 8 0M53 47q4-4 8 0M50 50v10h-4M40 65q10 7 20 0" />
  </>,
  /* 32 Moon */ <>
    <path className="len-t" d="M62 10C32 8 12 30 14 56s28 44 58 34C48 88 36 72 36 52S46 16 62 10z" />
    <path d="M34 40l-6 4 6 3M26 34q5-3 10 0M28 62q6 4 10 0M22 52h.5M24 72l8 6M20 62l6 6" />
    <path className="len-p" d={`${star(68, 32, 8)}${star(84, 58, 6)}${star(62, 66, 4)}`} />
    <path d="M58 100q8-8 18 0 8-10 18 0" />
  </>,
  /* 33 Key */ <>
    <path className="len-t" d="M50 6c-16 0-24 12-20 24l12 10v6h16v-6l12-10c4-12-4-24-20-24zm0 9c8 0 12 6 10 13s-18 7-20 0 2-13 10-13z" fillRule="evenodd" />
    <path className="len-t" d="M45 46h10v56H45zM40 52h20v6H40z" />
    <path className="len-t" d="M55 78h18v8h-8v6h8v10H55z" />
    <path d="M50 62v36M34 20q2-8 10-9" />
  </>,
  /* 34 Fish */ <>
    <path className="len-t" d="M10 36q28-28 58 0l18-14-4 18 4 18-18-14Q38 72 10 36z" />
    <path className="len-p" d="M90 76Q62 50 32 76L14 64l4 17-4 17 18-12q30 26 58-10z" />
    <circle className="len-k" cx="21" cy="34" r="2.4" />
    <circle className="len-k" cx="79" cy="74" r="2.4" />
    <path d="M30 24q8 12 0 24M40 28q4 5 0 9M50 30q4 5 0 9M42 40q4 5 0 9M70 64q-8 12 0 22M60 68q-4 5 0 9M50 70q-4 5 0 9M10 40l8 1M90 80l-8 0M6 108q10-6 20 0t20 0 20 0 20 0" />
  </>,
  /* 35 Anchor */ <>
    <circle cx="50" cy="14" r="8" strokeWidth="4" />
    <path className="len-t" d="M46 22h8v10h18v8H54v52q22-4 26-22l-8 4 14-20 10 22-8-4q-6 30-38 34-32-4-38-34l-8 4 10-22 14 20-8-4q4 18 26 22V40H28v-8h18z" />
    <path d="M50 42v54M58 16q22 2 14 22t-30 18q-20 4-10 20" strokeWidth="1.2" />
  </>,
  /* 36 Cross */ <>
    {ground}
    <path className="len-t" d="M43 6h14v24h24v14H57v50H43V44H19V30h24z" />
    <path d="M50 10v80M23 37h54M30 98q6-10 20-10t20 10M36 20l-10-8M64 20l10-8M34 52l-8 6M66 52l8 6" />
  </>,
];

export function CardArt({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 100 112" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      {ART[n - 1]}
    </svg>
  );
}
