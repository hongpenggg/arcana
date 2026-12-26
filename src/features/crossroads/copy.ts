/** Arcana editorial: how each system is named at the moment of casting. */
import type { SystemId } from '../../core/types.js';

export const CAST_LABELS: Record<SystemId, string> = {
  tarot: 'Draw the tarot cards',
  lenormand: 'Lay the Lenormand cards',
  iching: 'Cast the hexagram',
  omikuji: 'Draw an omikuji slip',
  kaucim: 'Shake out a kau cim stick',
  geomancy: 'Mark the sand',
  runes: 'Draw the runes',
};

/** Where a system's answer comes from. Plain description, not a ranking. */
export const HOW_IT_ANSWERS: Record<SystemId, string> = {
  tarot: 'Pictures read against named positions, so the layout supplies part of the question.',
  lenormand: 'Small plain pictures read together as a phrase, each one colouring its neighbour.',
  iching: 'A described situation and, through changing lines, the situation it is moving towards.',
  omikuji: 'One written slip, already graded and worded, received rather than assembled.',
  kaucim: 'One numbered poem that speaks through a story or image, then applied to your case.',
  geomancy: 'Figures derived from one another by rule until a single Judge remains.',
  runes: 'Single signs with names and sparse old verses; the casting method itself is modern.',
};
