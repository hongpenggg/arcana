/** Chinese beside English, with the display choices that go with it. */
import { useState, type ReactNode } from 'react';
import { SegmentedControl } from '../../ui/index.js';
import type { Passage } from './text.js';

export interface Script {
  show: boolean;
  simplified: boolean;
}

export function useScript(): [Script, (s: Script) => void] {
  return useState<Script>({ show: true, simplified: false });
}

export function ScriptControls({ script, onChange }: { script: Script; onChange: (s: Script) => void }) {
  return (
    <div className="ic-controls">
      <label className="ic-check">
        <input type="checkbox" checked={script.show} onChange={(e) => onChange({ ...script, show: e.target.checked })} />
        Show Chinese
      </label>
      {script.show && (
        <SegmentedControl
          label="Chinese characters"
          hideLabel
          options={[
            { value: 'traditional', label: 'Traditional' },
            { value: 'simplified', label: 'Simplified' },
          ]}
          value={script.simplified ? 'simplified' : 'traditional'}
          onChange={(v) => onChange({ ...script, simplified: v === 'simplified' })}
        />
      )}
    </div>
  );
}

export function PassageView({ passage, script, heading }: { passage: Passage; script: Script; heading?: ReactNode }) {
  return (
    <div className="ic-passage">
      {heading}
      <div className={script.show ? 'ic-pair' : undefined}>
        {script.show && (
          <p className="ic-zh" lang={script.simplified ? 'zh-Hans' : 'zh-Hant'}>
            {passage.zh[script.simplified ? 1 : 0]}
          </p>
        )}
        <div className="min-w-0">
          {passage.en ? (
            <blockquote className="ic-legge">
              <p>{passage.en}</p>
              <footer className="text-xs text-muted">James Legge, 1882</footer>
            </blockquote>
          ) : (
            <p className="text-sm text-muted">No public-domain translation of this passage is included.</p>
          )}
          <p className="mt-2">
            <span className="text-xs text-muted">In plain words (Arcana editorial): </span>
            {passage.note}
          </p>
        </div>
      </div>
    </div>
  );
}
