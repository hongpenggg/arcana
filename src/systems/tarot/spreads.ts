/** The six built-in spreads. Coordinates are in card widths (x) and card heights (y). */
import type { Spread } from '../../core/types.js';

export const SPREADS: Spread[] = [
  {
    id: 'single',
    name: 'Daily Draw',
    description: 'One card for a focus or a simple question.',
    positions: [{ name: 'The card', description: 'A theme to hold in mind for your question or your day.', x: 0, y: 0 }],
  },
  {
    id: 'three-card',
    name: 'Past, Present, Future',
    description: 'A situation read along a line of time.',
    positions: [
      { name: 'Past', description: 'What has led here and still has an effect.', x: 0, y: 0 },
      { name: 'Present', description: 'How things stand now.', x: 1.15, y: 0 },
      { name: 'Future', description: 'Where things are heading if the present course continues. It can change.', x: 2.3, y: 0 },
    ],
  },
  {
    id: 'mind-body-spirit',
    name: 'Mind, Body, Spirit',
    description: 'A check-in across three sides of yourself.',
    positions: [
      { name: 'Mind', description: 'What is occupying your thoughts.', x: 0, y: 0 },
      { name: 'Body', description: 'Your energy, habits and physical surroundings. This is not a health assessment.', x: 1.15, y: 0 },
      { name: 'Spirit', description: 'What gives you meaning at the moment, or is missing.', x: 2.3, y: 0 },
    ],
  },
  {
    id: 'career-path',
    name: 'Career Path',
    description: 'Where your work stands and what you might do next.',
    positions: [
      { name: 'Current role', description: 'Where you are now in your work.', x: 0, y: 0 },
      { name: 'Challenges', description: 'What is making progress harder.', x: 1.15, y: 0 },
      { name: 'Hidden factors', description: 'What you may not be taking into account.', x: 2.3, y: 0 },
      { name: 'Advice', description: 'An approach worth trying.', x: 0.575, y: 1.08 },
      { name: 'Outcome', description: 'Where that approach could lead. It is not a promise.', x: 1.725, y: 1.08 },
    ],
  },
  {
    id: 'love-match',
    name: 'Love & Relationships',
    description: 'What is passing between you and someone else.',
    positions: [
      { name: 'You', description: 'What you bring to this and how you are placed in it.', x: 0, y: 0 },
      { name: 'Them', description: 'How they come across to you and what you can observe. A card cannot tell you what another person thinks or feels.', x: 2.3, y: 0 },
      { name: 'The bond', description: 'The character of what lies between you.', x: 1.15, y: 0.5 },
      { name: 'Challenges', description: 'Where the friction is.', x: 0.575, y: 1.6 },
      { name: 'Potential', description: 'What this could grow into with care from both sides.', x: 1.725, y: 1.6 },
    ],
  },
  {
    id: 'celtic-cross',
    name: 'Celtic Cross',
    description: 'Ten positions: a cross around the matter and a column of four beside it.',
    positions: [
      { name: 'The present', description: 'The heart of the matter as it stands.', x: 1.35, y: 1.55 },
      { name: 'The challenge', description: 'What crosses it: the obstacle or complication.', x: 1.35, y: 1.55, crossed: true },
      { name: 'The past', description: 'What is now passing out of the picture.', x: 0, y: 1.55 },
      { name: 'The future', description: 'What is coming into play next.', x: 2.7, y: 1.55 },
      { name: 'Above', description: 'Your aim, or the best that could come of this and has not yet.', x: 1.35, y: 0.5 },
      { name: 'Below', description: 'The foundation: what underlies the matter, perhaps unnoticed.', x: 1.35, y: 2.6 },
      { name: 'Your approach', description: 'Your own stance in this, and what you might do.', x: 4, y: 3.15 },
      { name: 'External influences', description: 'The people and surroundings affecting it.', x: 4, y: 2.1 },
      { name: 'Hopes and fears', description: 'What you hope for or dread. Often both at once.', x: 4, y: 1.05 },
      { name: 'Outcome', description: 'Where these influences tend if nothing changes.', x: 4, y: 0 },
    ],
  },
];

export const MAX_TAROT_POSITIONS = 12;

export function builtInSpread(id: string): Spread | undefined {
  return SPREADS.find((s) => s.id === id);
}
