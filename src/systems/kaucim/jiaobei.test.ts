import { describe, expect, it } from 'vitest';
import { rngFromSeed } from '../../core/random.js';
import { OUTCOMES, outcomeOf, throwBlocks } from './jiaobei.js';

describe('moon blocks', () => {
  it('read one flat and one round as yes, both flat as laughing and both round as no', () => {
    expect(outcomeOf(['flat', 'round'])).toBe('sheng');
    expect(outcomeOf(['round', 'flat'])).toBe('sheng');
    expect(outcomeOf(['flat', 'flat'])).toBe('xiao');
    expect(outcomeOf(['round', 'round'])).toBe('yin');
    expect(OUTCOMES.sheng.meaning).toBe('Yes');
    expect(OUTCOMES.yin.meaning).toBe('No');
  });

  it('lands in the stated idealised proportions', () => {
    const rng = rngFromSeed('feedfacefeedfacefeedfacefeedface');
    const counts = { sheng: 0, xiao: 0, yin: 0 };
    const n = 20000;
    for (let i = 0; i < n; i++) counts[throwBlocks(rng).outcome]++;
    expect(counts.sheng / n).toBeCloseTo(0.5, 1);
    expect(counts.xiao / n).toBeCloseTo(0.25, 1);
    expect(counts.yin / n).toBeCloseTo(0.25, 1);
  });
});
