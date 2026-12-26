/** Arcana editorial: hand-written history questions. The first choice is the right one; rounds shuffle them. */
export interface HistoryQuestion {
  id: string;
  prompt: string;
  choices: [string, string, string, string];
  explanation: string;
  sourceIds: string[];
  link: { to: string; label: string };
}

const tarotHistory = { to: '/learn/history', label: 'Read the history of tarot' };

export const HISTORY_QUESTIONS: HistoryQuestion[] = [
  {
    id: 'tarot-first-records',
    prompt: 'Where and when do the first records of tarot cards come from?',
    choices: ['Northern Italy in the 1440s', 'Egypt in antiquity', 'Paris in the 1780s', 'London in 1909'],
    explanation:
      'The earliest records are from the courts and towns of northern Italy in the 1440s. The Egyptian story was proposed in Paris more than three centuries later, without evidence.',
    sourceIds: ['core-dummett-game'],
    link: tarotHistory,
  },
  {
    id: 'tarot-first-use',
    prompt: 'What were tarot cards first used for?',
    choices: ['Playing a trick-taking game', 'Telling fortunes', 'Teaching astrology', 'Initiating members of a secret order'],
    explanation: 'Tarot was made for play: the extra cards form a permanent suit of trumps that beats the others.',
    sourceIds: ['core-dummett-game'],
    link: tarotHistory,
  },
  {
    id: 'tarot-egypt',
    prompt: 'Who printed the claim, in 1781, that tarot preserved the wisdom of ancient Egypt?',
    choices: ['Antoine Court de Gébelin', 'Pamela Colman Smith', 'Michael Dummett', 'Johann Kaspar Hechtel'],
    explanation: 'Court de Gébelin published the claim in 1781. There was no evidence for it then and there is none now.',
    sourceIds: ['core-wicked-pack'],
    link: tarotHistory,
  },
  {
    id: 'tarot-smith',
    prompt: 'Who drew the Rider-Waite-Smith deck, published in 1909?',
    choices: ['Pamela Colman Smith', 'Arthur Edward Waite', 'Éliphas Lévi', 'Antoine Court de Gébelin'],
    explanation: 'Smith drew the cards to Waite’s direction. Rider was the London publisher.',
    sourceIds: ['core-waite-key'],
    link: tarotHistory,
  },
  {
    id: 'lenormand-game',
    prompt: 'The 36 Lenormand subjects come from which earlier work?',
    choices: ['A German race game, the Game of Hope', 'A French medical almanac', 'The trumps of the Marseille tarot', 'A Roman book of lots'],
    explanation: 'Johann Kaspar Hechtel’s Game of Hope, published in Nuremberg about 1799, supplies the subjects and their numbering.',
    sourceIds: ['core-hechtel-game'],
    link: { to: '/encyclopedia/lenormand', label: 'Browse the 36 cards' },
  },
  {
    id: 'lenormand-name',
    prompt: 'What did Marie-Anne Lenormand have to do with the deck that carries her name?',
    choices: [
      'Publishers used her name; she did not design it',
      'She designed it and taught it in Paris',
      'She painted the first set by hand',
      'She translated it from an Italian original',
    ],
    explanation: 'She was a well-known Paris fortune-teller who died in 1843. Decks were sold under her name afterwards.',
    sourceIds: ['core-wicked-pack'],
    link: { to: '/encyclopedia/lenormand', label: 'Browse the 36 cards' },
  },
  {
    id: 'yijing-use',
    prompt: 'What was the core of the Yijing before commentaries made it a philosophical classic?',
    choices: ['A manual for divination', 'A tax register', 'A collection of love songs', 'A guide to court dress'],
    explanation: 'The text began as a divination manual. Later commentaries gave it the philosophical reading it is also known for.',
    sourceIds: ['core-smith-yijing'],
    link: { to: '/encyclopedia/iching', label: 'Browse the hexagrams' },
  },
  {
    id: 'geomancy-route',
    prompt: 'Latin European geomancy was taken over from which tradition?',
    choices: ['Arabic sand divination, ʿilm al-raml', 'Norse rune carving', 'Japanese temple lots', 'Italian card play'],
    explanation: 'The art reached Latin Europe from the Arabic-speaking world, where marks were made in sand.',
    sourceIds: ['core-savage-smith', 'core-skinner-geomancy'],
    link: { to: '/encyclopedia/geomancy', label: 'Browse the sixteen figures' },
  },
  {
    id: 'runes-writing',
    prompt: 'What does the surviving evidence show runes were, above all?',
    choices: ['Letters used for writing', 'A deck of fortune-telling tokens', 'A calendar', 'A system of musical notation'],
    explanation: 'Runes are writing systems. Evidence for how, or whether, they were used to divine is thin.',
    sourceIds: ['core-barnes-runes'],
    link: { to: '/encyclopedia/runes', label: 'Browse the runes' },
  },
  {
    id: 'runes-tacitus',
    prompt: 'Tacitus describes Germanic lot-casting with marked slips. What does his account not say?',
    choices: ['That the marks were runes', 'That the slips came from a branch', 'That the slips were scattered', 'That marks were put on the slips'],
    explanation: 'He mentions marks on slips cut from a branch and scattered, but never says what the marks were.',
    sourceIds: ['core-tacitus-germania'],
    link: { to: '/encyclopedia/runes', label: 'Browse the runes' },
  },
];
