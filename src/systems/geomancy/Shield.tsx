import { NODE_IDS, NODE_NAMES, PARENTS, type Chart, type NodeId } from './chart.js';
import { Dots, spokenPattern } from './Dots.js';

const SHORT: Record<NodeId, string> = {
  m1: 'M1', m2: 'M2', m3: 'M3', m4: 'M4', d1: 'D1', d2: 'D2', d3: 'D3', d4: 'D4',
  n1: 'N1', n2: 'N2', n3: 'N3', n4: 'N4', rw: 'Right Witness', lw: 'Left Witness', j: 'Judge', r: 'Reconciler',
};

/** The figures a node was made from. */
export function sourcesOf(id: NodeId): NodeId[] {
  if (id.startsWith('d')) return ['m1', 'm2', 'm3', 'm4'];
  return PARENTS[id] ?? [];
}

export interface ShieldProps {
  chart: Chart;
  revealed: ReadonlySet<NodeId>;
  selected?: NodeId;
  /** The node that has just been made, which animates in. */
  fresh?: NodeId;
  onSelect: (id: NodeId) => void;
}

/** Read right to left: the First Mother is at the top right. */
export function Shield({ chart, revealed, selected, fresh, onSelect }: ShieldProps) {
  const parents = new Set(selected ? sourcesOf(selected) : []);
  return (
    <div className="geo-shield" role="group" aria-label="Shield chart, read from right to left">
      {NODE_IDS.map((id) => {
        const figure = chart[id];
        if (!revealed.has(id)) return <div key={id} className={`geo-cell geo-${id} geo-blank`} aria-hidden="true" />;
        return (
          <button
            key={id}
            type="button"
            className={`geo-cell geo-${id}${parents.has(id) ? ' is-parent' : ''}${fresh === id ? ' is-fresh' : ''}`}
            aria-pressed={selected === id}
            aria-label={`${NODE_NAMES[id]}: ${figure.name}, ${spokenPattern(figure.pattern)}`}
            onClick={() => onSelect(id)}
          >
            <Dots pattern={figure.pattern} />
            <span className="geo-tag">{SHORT[id]}</span>
            <span className="geo-figname">{figure.name}</span>
          </button>
        );
      })}
    </div>
  );
}
