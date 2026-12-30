import type { Hexagram } from './data.js';

/** The hexagram's name brushed down the page: the anchor of the room. */
export function NamePlate({ hexagram: h, simplified = false, level = 2 }: { hexagram: Hexagram; simplified?: boolean; level?: 2 | 3 }) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div className="ic-plate">
      <p className="ic-name" lang={simplified ? 'zh-Hans' : 'zh-Hant'} aria-hidden="true">
        {simplified ? h.simplified : h.traditional}
      </p>
      <div className="ic-plate-text">
        <Heading className="text-2xl">
          <span className="ic-seal">{h.number}</span>
          {h.english}
        </Heading>
        <p>
          <span lang={simplified ? 'zh-Hans' : 'zh-Hant'}>{simplified ? h.simplified : h.traditional}</span> {h.pinyin}. Legge
          writes it {h.legge}.
        </p>
        <p className="text-sm text-muted">
          {h.upper.image} ({h.upper.chinese}) above {h.lower.image} ({h.lower.chinese})
        </p>
      </div>
    </div>
  );
}
