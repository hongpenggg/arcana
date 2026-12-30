import { Dots, spokenPattern } from '../../systems/geomancy/Dots.js';
import { CardArt } from '../../systems/lenormand/art.js';
import { cardArt } from '../../systems/tarot/art.js';
import { CardImage } from '../../ui/CardImage.js';
import type { Visual } from './quiz.js';

/** The object being asked about, on a specimen plate. Its text alternative never names it. */
export function Plate({ visual }: { visual: Visual }) {
  if (visual.kind === 'tarot') {
    const src = cardArt('rws', visual.cardId)?.file;
    // The pack prints a numeral on each trump and a title on trumps and court cards: hide both.
    const [group, rank] = visual.cardId.split('-');
    const crop =
      group === 'major'
        ? '[clip-path:inset(9%_0_16%_0_round_6px)]'
        : Number(rank) > 10
          ? '[clip-path:inset(0_0_16%_0_round_6px)]'
          : '';
    return (
      <figure className="flex flex-col items-center gap-3">
        {src && <CardImage src={src} alt={visual.description} fallbackLabel="Picture unavailable" loading="eager" className={`w-44 rounded-md ${crop}`} />}
        {src ? (
          <details className="max-w-reading">
            <summary className="min-h-touch cursor-pointer py-2 text-sm underline">Describe the picture in words</summary>
            <p>{visual.description}</p>
          </details>
        ) : (
          <p className="max-w-reading">{visual.description}</p>
        )}
      </figure>
    );
  }
  if (visual.kind === 'lenormand') {
    return (
      <div aria-hidden="true" className="mx-auto h-40 w-32 rounded-md border border-rule p-2 [&_svg]:h-full [&_svg]:w-full">
        <CardArt n={visual.n} />
      </div>
    );
  }
  if (visual.kind === 'lines') {
    const bits = [...visual.lines];
    return (
      <div
        role="img"
        aria-label={`Lines from the bottom up: ${bits.map((b) => (b === '1' ? 'solid' : 'broken')).join(', ')}`}
        className="mx-auto flex w-32 flex-col-reverse gap-2"
      >
        {bits.map((bit, i) => (
          <span key={i} className="flex h-3 justify-between">
            {bit === '1' ? <span className="w-full bg-current" /> : [0, 1].map((half) => <span key={half} className="w-[43%] bg-current" />)}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div role="img" aria-label={`A figure with ${spokenPattern(visual.pattern)}`} className="mx-auto w-24 [&_svg]:w-full [&_svg]:fill-current">
      <Dots pattern={visual.pattern} />
    </div>
  );
}
