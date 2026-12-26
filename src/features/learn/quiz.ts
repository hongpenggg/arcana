/** Quiz questions built from the systems' own data. Pure: the same seed gives the same round. */
import { randomInt, shuffle } from '../../core/random.js';
import { symbols, type AtlasSymbol } from '../atlas/data/index.js';
import type { GeomanticPattern, Rng } from '../../core/types.js';
import { FIGURES } from '../../systems/geomancy/data.js';
import { hexagrams, trigrams, type Hexagram } from '../../systems/iching/data.js';
import { CARDS, insetLabel } from '../../systems/lenormand/data.js';
import { allCardIds, getCard } from '../../systems/tarot/data.js';
import { HISTORY_QUESTIONS } from './history-questions.js';

export type Visual =
  | { kind: 'tarot'; cardId: string; description: string }
  | { kind: 'lenormand'; n: number }
  | { kind: 'figure'; pattern: GeomanticPattern }
  /** '1' solid, '0' broken, bottom line first. */
  | { kind: 'lines'; lines: string };

export interface Question {
  itemId: string;
  prompt: string;
  visual?: Visual;
  choices: string[];
  /** Index into choices. */
  answer: number;
  explanation: string;
  link?: { to: string; label: string };
  sourceIds?: string[];
}

export type TopicId = 'tarot-cards' | 'tarot-meanings' | 'tarot-orientation' | 'lenormand' | 'figures' | 'trigrams' | 'hexagrams' | 'symbols' | 'history';

export interface Topic {
  id: TopicId;
  name: string;
  description: string;
  /** Earned once every item has been answered correctly at least once. */
  achievement: string;
  items: string[];
  question: (itemId: string, rng: Rng) => Question;
}

/** Puts the right answer among the distractors at a random place. */
function mix(rng: Rng, right: string, wrong: string[]): { choices: string[]; answer: number } {
  const choices = shuffle(rng, [right, ...wrong]);
  return { choices, answer: choices.indexOf(right) };
}

const pick = <T>(rng: Rng, from: readonly T[], n: number): T[] => shuffle(rng, from).slice(0, n);

/** Every id passed here comes from allCardIds. */
const tarot = (id: string) => getCard(id)!;

const tarotLink = (id: string, name: string) => ({ to: `/encyclopedia/tarot/${id}`, label: `Read about ${name}` });

/** Removes the card's own name from its picture description, so the description does not answer the question. */
export function maskName(description: string, name: string): string {
  const bare = name.replace(/^The /, '');
  const words = [name, bare, ...(name.includes(' of ') ? [] : bare.split(' ').filter((w) => w.length > 3))];
  return words.reduce((text, word) => text.replace(new RegExp(`\\b${word}\\b`, 'gi'), '(this card)'), description);
}

function identify(id: string, rng: Rng): Question {
  const card = tarot(id);
  const others = pick(rng, allCardIds.filter((other) => other !== id), 3).map((other) => tarot(other).name);
  return {
    itemId: id,
    prompt: 'Which card is this?',
    visual: { kind: 'tarot', cardId: id, description: maskName(card.visual, card.name) },
    ...mix(rng, card.name, others),
    explanation: `This is ${card.name}. ${card.visual}`,
    link: tarotLink(id, card.name),
  };
}

const wordsOf = (id: string) => {
  const { upright, reversed } = tarot(id).keywords;
  return new Set([...upright, ...reversed].flatMap((k) => k.toLowerCase().split(/\s+/)).filter((w) => w.length > 3));
};

/** Cards whose keywords share no word with this one, so they cannot also be right. */
export function unrelatedCards(id: string): string[] {
  const mine = wordsOf(id);
  return allCardIds.filter((other) => other !== id && ![...wordsOf(other)].some((w) => mine.has(w)));
}

function meaning(id: string, rng: Rng): Question {
  const card = tarot(id);
  const others = pick(rng, unrelatedCards(id), 3).map((other) => tarot(other).name);
  return {
    itemId: id,
    prompt: `Which card has these upright keywords: ${card.keywords.upright.join(', ')}?`,
    ...mix(rng, card.name, others),
    explanation: `${card.name}, upright. ${card.upright}`,
    link: tarotLink(id, card.name),
  };
}

function orientation(id: string, rng: Rng): Question {
  const card = tarot(id);
  const reversed = randomInt(rng, 2) === 1;
  const words = reversed ? card.keywords.reversed : card.keywords.upright;
  return {
    itemId: id,
    prompt: `${card.name}: does this app give “${words.join(', ')}” as its upright or its reversed keywords?`,
    choices: ['Upright', 'Reversed'],
    answer: reversed ? 1 : 0,
    explanation: reversed ? `Reversed. ${card.reversed}` : `Upright. ${card.upright}`,
    link: tarotLink(id, card.name),
  };
}

function lenormand(id: string, rng: Rng): Question {
  const card = CARDS.find((c) => String(c.n) === id)!;
  const others = pick(rng, CARDS.filter((c) => c !== card), 3).map((c) => c.name);
  return {
    itemId: id,
    prompt: `What is Lenormand card ${card.n}, the ${insetLabel(card).toLowerCase()}, called?`,
    visual: { kind: 'lenormand', n: card.n },
    ...mix(rng, card.name, others),
    explanation: `Card ${card.n} is the ${card.name}. ${card.traditional}`,
    link: { to: `/encyclopedia/lenormand/${card.n}`, label: `Read about the ${card.name}` },
  };
}

const figureName = (f: (typeof FIGURES)[number]) => `${f.name}, ${f.english}`;

function figure(id: string, rng: Rng): Question {
  const found = FIGURES.find((f) => f.id === id)!;
  const others = pick(rng, FIGURES.filter((f) => f !== found), 3).map(figureName);
  return {
    itemId: id,
    prompt: 'Which geomantic figure is this?',
    visual: { kind: 'figure', pattern: found.pattern },
    ...mix(rng, figureName(found), others),
    explanation: `${figureName(found)}: ${found.keywords}. ${found.meaning}`,
    link: { to: `/encyclopedia/geomancy/${found.id}`, label: `Read about ${found.name}` },
  };
}

const trigramName = (t: (typeof trigrams)[number]) => `${t.pinyin}, ${t.image}`;

function trigram(id: string, rng: Rng): Question {
  const found = trigrams.find((t) => t.id === id)!;
  const others = pick(rng, trigrams.filter((t) => t !== found), 3).map(trigramName);
  return {
    itemId: id,
    prompt: 'Which trigram is this?',
    visual: { kind: 'lines', lines: found.lines },
    ...mix(rng, trigramName(found), others),
    explanation: `${found.chinese} ${found.pinyin} is ${found.image}; its quality is ${found.quality}. Trigrams are read from the bottom line up.`,
    link: { to: '/encyclopedia/iching', label: 'Browse the hexagrams and trigrams' },
  };
}

const pairName = (h: Hexagram) => `${h.lower.image} below, ${h.upper.image} above`;

function hexagramStructure(id: string, rng: Rng): Question {
  const found = hexagrams.find((h) => h.id === id)!;
  // Every hexagram has its own pair of trigrams, so any other hexagram is a wrong pair.
  const others = pick(rng, hexagrams.filter((h) => h !== found), 3).map(pairName);
  return {
    itemId: id,
    prompt: `Hexagram ${found.number}, ${found.english}: which two trigrams make it?`,
    visual: { kind: 'lines', lines: found.lines },
    ...mix(rng, pairName(found), others),
    explanation: `The lower three lines are ${found.lower.pinyin} (${found.lower.image}) and the upper three are ${found.upper.pinyin} (${found.upper.image}).`,
    link: { to: `/encyclopedia/iching/${found.number}`, label: `Read about hexagram ${found.number}` },
  };
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Removes the symbol's own names, and their plurals, so the passage does not answer the question. */
export function maskSymbol(text: string, symbol: Pick<AtlasSymbol, 'name' | 'altNames'>): string {
  return [symbol.name, ...symbol.altNames]
    .flatMap((name) => [name, name.replace(/^The /, '')])
    .sort((a, b) => b.length - a.length)
    .reduce((out, name) => out.replace(new RegExp(`\\b${escape(name)}(?:es|s|’s|'s)?\\b`, 'gi'), '(the symbol)'), text);
}

function symbolInHistory(slug: string, rng: Rng): Question {
  const symbol = symbols.find((s) => s.slug === slug)!;
  // A related symbol shares too much of the story to be a fair wrong answer.
  const others = pick(rng, symbols.filter((s) => s !== symbol && !symbol.related.includes(s.slug)), 3).map((s) => s.name);
  return {
    itemId: slug,
    prompt: `Which symbol is this passage about? “${maskSymbol(symbol.history, symbol)}”`,
    ...mix(rng, symbol.name, others),
    explanation: `${symbol.name}, ${symbol.contexts.join(', ')}; ${symbol.period.charAt(0).toLowerCase()}${symbol.period.slice(1)}. ${symbol.history}`,
    link: { to: `/atlas/${symbol.slug}`, label: `Read about this symbol: ${symbol.name}` },
    sourceIds: symbol.sourceIds,
  };
}

function history(id: string, rng: Rng): Question {
  const q = HISTORY_QUESTIONS.find((h) => h.id === id)!;
  const [right, ...wrong] = q.choices;
  return {
    itemId: id,
    prompt: q.prompt,
    ...mix(rng, right, wrong),
    explanation: q.explanation,
    link: q.link,
    sourceIds: q.sourceIds,
  };
}

export const TOPICS: Topic[] = [
  { id: 'tarot-cards', name: 'Name the tarot card', description: 'Recognise the Waite-Smith pictures.', achievement: 'Knows the seventy-eight pictures', items: allCardIds, question: identify },
  { id: 'tarot-meanings', name: 'Match a tarot meaning', description: 'Find the card from its upright keywords.', achievement: 'Can match every card to its meaning', items: allCardIds, question: meaning },
  { id: 'tarot-orientation', name: 'Upright or reversed', description: 'Tell the two sides of a card apart.', achievement: 'Tells upright from reversed across the pack', items: allCardIds, question: orientation },
  { id: 'lenormand', name: 'Lenormand names', description: 'The thirty-six pictures and their numbers.', achievement: 'Knows the thirty-six Lenormand cards', items: CARDS.map((c) => String(c.n)), question: lenormand },
  { id: 'figures', name: 'Geomantic figures', description: 'Read the sixteen figures from their points.', achievement: 'Knows the sixteen figures', items: FIGURES.map((f) => f.id), question: figure },
  { id: 'trigrams', name: 'The eight trigrams', description: 'The three-line figures of the Yijing.', achievement: 'Knows the eight trigrams', items: trigrams.map((t) => t.id), question: trigram },
  { id: 'hexagrams', name: 'Hexagram structure', description: 'See the two trigrams inside six lines.', achievement: 'Can take apart all sixty-four hexagrams', items: hexagrams.map((h) => h.id), question: hexagramStructure },
  { id: 'symbols', name: 'Symbols in history', description: 'Match a symbol to what it has meant in particular times and places.', achievement: 'Can place every Atlas symbol in its history', items: symbols.map((s) => s.slug), question: symbolInHistory },
  { id: 'history', name: 'History', description: 'Where these practices came from, with sources.', achievement: 'Has the history straight', items: HISTORY_QUESTIONS.map((h) => h.id), question: history },
];

export const ROUND_SIZE = 8;

/** Items not yet answered correctly come first, so every item can be reached. */
export function makeRound(topic: Topic, rng: Rng, known: readonly string[] = [], size = ROUND_SIZE): Question[] {
  const unseen = shuffle(rng, topic.items.filter((id) => !known.includes(id)));
  const seen = shuffle(rng, topic.items.filter((id) => known.includes(id)));
  return [...unseen, ...seen].slice(0, size).map((id) => topic.question(id, rng));
}
