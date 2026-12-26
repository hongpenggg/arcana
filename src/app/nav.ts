import { definitions } from '../core/definitions.js';

export interface NavGroup {
  label: string;
  links: { to: string; label: string }[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Sanctuary',
    links: [
      { to: '/', label: 'Home' },
      { to: '/daily', label: 'Daily Oracle' },
      { to: '/learn/guide', label: 'Introduction to Arcana' },
    ],
  },
  {
    label: 'Oracle Library',
    links: [
      { to: '/oracles', label: 'All oracles' },
      ...definitions.map((d) => ({ to: `/oracles/${d.id}`, label: d.name })),
      { to: '/crossroads', label: 'Crossroads' },
    ],
  },
  {
    label: 'Encyclopedia',
    links: [
      { to: '/encyclopedia', label: 'All encyclopedias' },
      ...definitions.map((d) => ({ to: `/encyclopedia/${d.id}`, label: `${d.name}: ${d.encyclopediaName.replace(/^The /, '').toLowerCase()}` })),
      { to: '/atlas', label: 'Symbolism Atlas' },
    ],
  },
  {
    label: 'Learn and Play',
    links: [
      { to: '/learn', label: 'All lessons and games' },
      { to: '/oracles/tarot?tutorial=1', label: 'Tarot tutorial' },
      { to: '/learn/quizzes', label: 'Knowledge quizzes' },
      { to: '/learn/interpret', label: 'Practise interpretation' },
      { to: '/learn/history', label: 'History of tarot' },
      { to: '/learn/tarocchi', label: 'Play tarocchi' },
    ],
  },
  {
    label: 'My Grimoire',
    links: [
      { to: '/grimoire', label: 'Reading history and notes' },
      { to: '/daily', label: 'Daily draws' },
      { to: '/spreads', label: 'Saved spreads' },
      { to: '/grimoire?kind=crossroads', label: 'Crossroads readings' },
    ],
  },
];
