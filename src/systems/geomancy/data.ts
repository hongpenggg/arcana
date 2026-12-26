/**
 * The sixteen Latin figures. Patterns run head to feet: 1 = one point, 2 = two.
 * Correspondences are labelled by the scheme that gives them because the schemes disagree.
 * Meanings are Arcana editorial summaries of the Latin European tradition.
 */
import type { GeomanticPattern } from '../../core/types.js';

export type Planet = 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Lunar nodes';
export type Element = 'Fire' | 'Air' | 'Water' | 'Earth';
export type Stability = 'stable' | 'mobile';

export interface Figure {
  id: string;
  name: string;
  english: string;
  pattern: GeomanticPattern;
  planet: Planet;
  /** Agrippa's first scheme: signs follow the houses of the ruling planet. Absent for Puer, where the printed text has Puella twice. */
  signAgrippaRulers?: string;
  /** The other, commoner order that Agrippa also reports. */
  signAgrippaCommon: string;
  /** The assignment usual in modern handbooks. */
  signModern: string;
  /** Element by which the figure's own structure is ruled, in modern handbooks. */
  element: Element;
  /** Element of the modern handbooks' zodiac sign. */
  signElement: Element;
  stability: Stability;
  keywords: string;
  meaning: string;
  reflection: string;
}

const f = (figure: Figure): Figure => figure;

export const FIGURES: readonly Figure[] = [
  f({ id: 'via', name: 'Via', english: 'the Way', pattern: [1, 1, 1, 1], planet: 'Moon',
    signAgrippaRulers: 'Cancer', signAgrippaCommon: 'Virgo', signModern: 'Cancer', element: 'Water', signElement: 'Water', stability: 'mobile',
    keywords: 'movement, passage, change',
    meaning: 'A single track of points from head to feet. It reads as travel and change of state: things are on the road and will not stay as they are. Welcome for journeys, unhelpful where you want something to hold.',
    reflection: 'What is already moving, whether or not you push it?' }),
  f({ id: 'populus', name: 'Populus', english: 'the People', pattern: [2, 2, 2, 2], planet: 'Moon',
    signAgrippaRulers: 'Cancer', signAgrippaCommon: 'Aquarius', signModern: 'Cancer', element: 'Water', signElement: 'Water', stability: 'stable',
    keywords: 'gathering, the many, reflection',
    meaning: 'Every row doubled: a crowd. It takes its colour from what surrounds it, good with good figures and troubled with difficult ones. It often points to other people, public opinion or a matter that simply carries on.',
    reflection: 'Whose voices are shaping this, and which of them is yours?' }),
  f({ id: 'conjunctio', name: 'Conjunctio', english: 'the Joining', pattern: [2, 1, 1, 2], planet: 'Mercury',
    signAgrippaRulers: 'Virgo', signAgrippaCommon: 'Libra', signModern: 'Virgo', element: 'Air', signElement: 'Earth', stability: 'mobile',
    keywords: 'meeting, union, crossroads',
    meaning: 'Two narrow rows held between two wide ones, like paths crossing. It joins and recovers: meetings, agreements, lost things coming back. On its own it is neither good nor bad; it binds you to whatever it sits with.',
    reflection: 'What two things are asking to be brought together?' }),
  f({ id: 'carcer', name: 'Carcer', english: 'the Prison', pattern: [1, 2, 2, 1], planet: 'Saturn',
    signAgrippaRulers: 'Capricorn', signAgrippaCommon: 'Pisces', signModern: 'Capricorn', element: 'Earth', signElement: 'Earth', stability: 'stable',
    keywords: 'enclosure, delay, binding',
    meaning: 'A closed ring. It speaks of restriction, delay and being held. The same walls can protect: it helps where you want security or commitment and hinders where you want release.',
    reflection: 'Which limit here is a wall, and which is a shelter?' }),
  f({ id: 'tristitia', name: 'Tristitia', english: 'Sorrow', pattern: [2, 2, 2, 1], planet: 'Saturn',
    signAgrippaRulers: 'Aquarius', signAgrippaCommon: 'Sagittarius', signModern: 'Aquarius', element: 'Earth', signElement: 'Air', stability: 'stable',
    keywords: 'heaviness, sinking, endurance',
    meaning: 'A stake driven downwards. It reads as heaviness, disappointment and slow going. It is better for foundations, building and matters of land than for anything that needs to rise quickly.',
    reflection: 'What weight are you carrying that could be set down or shared?' }),
  f({ id: 'laetitia', name: 'Laetitia', english: 'Joy', pattern: [1, 2, 2, 2], planet: 'Jupiter',
    signAgrippaRulers: 'Sagittarius', signAgrippaCommon: 'Gemini', signModern: 'Pisces', element: 'Fire', signElement: 'Water', stability: 'mobile',
    keywords: 'joy, lift, good news',
    meaning: 'A single point raised over three pairs, like an arch or a fountain. It brings gladness and upward movement. Favourable for most questions, though its lift can pass quickly.',
    reflection: 'What would it look like to let this go well?' }),
  f({ id: 'acquisitio', name: 'Acquisitio', english: 'Gain', pattern: [2, 1, 2, 1], planet: 'Jupiter',
    signAgrippaRulers: 'Pisces', signAgrippaCommon: 'Aries', signModern: 'Sagittarius', element: 'Air', signElement: 'Fire', stability: 'stable',
    keywords: 'gain, holding, increase',
    meaning: 'Read as two cups turned upright, ready to hold. Something is obtained or grows: money, knowledge, help. Good almost everywhere, except where you are trying to be rid of something.',
    reflection: 'What are you ready to receive, and where will you put it?' }),
  f({ id: 'amissio', name: 'Amissio', english: 'Loss', pattern: [1, 2, 1, 2], planet: 'Venus',
    signAgrippaRulers: 'Libra', signAgrippaCommon: 'Sagittarius', signModern: 'Taurus', element: 'Fire', signElement: 'Earth', stability: 'mobile',
    keywords: 'loss, letting go, outflow',
    meaning: 'The cups turned over. What is held slips away. Poor for keeping or acquiring; useful when the aim is to release, to pay out or to get free. Love questions read it more kindly, as giving oneself.',
    reflection: 'What would you lose gladly?' }),
  f({ id: 'puella', name: 'Puella', english: 'the Girl', pattern: [1, 2, 1, 1], planet: 'Venus',
    signAgrippaRulers: 'Taurus', signAgrippaCommon: 'Cancer', signModern: 'Libra', element: 'Water', signElement: 'Air', stability: 'stable',
    keywords: 'grace, harmony, receptiveness',
    meaning: 'A figure of ease, beauty and agreeableness, older texts casting it as a young woman. It favours peace and pleasant company. Its weakness is that it waits, and can change with whoever acts on it.',
    reflection: 'Where would gentleness do more than force?' }),
  f({ id: 'puer', name: 'Puer', english: 'the Boy', pattern: [1, 1, 2, 1], planet: 'Mars',
    signAgrippaCommon: 'Scorpio', signModern: 'Aries', element: 'Air', signElement: 'Fire', stability: 'mobile',
    keywords: 'drive, rashness, contest',
    meaning: 'Read as a raised sword, older texts casting it as a young man. Energy, courage and quarrels. Good for contests and for starting a fight you must have; poor where patience is wanted.',
    reflection: 'Is this urgency yours, or just heat?' }),
  f({ id: 'albus', name: 'Albus', english: 'White', pattern: [2, 2, 1, 2], planet: 'Mercury',
    signAgrippaRulers: 'Gemini', signAgrippaCommon: 'Leo', signModern: 'Gemini', element: 'Water', signElement: 'Air', stability: 'stable',
    keywords: 'clarity, calm, careful thought',
    meaning: 'A goblet standing upright, pale and still. It stands for wisdom, honesty and measured progress. A mild figure: helpful for study, planning and beginnings that can go slowly.',
    reflection: 'What do you see once you stop hurrying?' }),
  f({ id: 'rubeus', name: 'Rubeus', english: 'Red', pattern: [2, 1, 2, 2], planet: 'Mars',
    signAgrippaRulers: 'Scorpio', signAgrippaCommon: 'Cancer', signModern: 'Scorpio', element: 'Air', signElement: 'Water', stability: 'mobile',
    keywords: 'passion, turmoil, warning',
    meaning: 'The goblet overturned and spilling red. Anger, appetite, deceit or upheaval. Older practice treated it as a warning, especially when it arrived first. It calls for caution rather than dread.',
    reflection: 'What would you decide differently after a night’s sleep?' }),
  f({ id: 'fortuna-major', name: 'Fortuna Major', english: 'the Greater Fortune', pattern: [2, 2, 1, 1], planet: 'Sun',
    signAgrippaRulers: 'Leo', signAgrippaCommon: 'Taurus', signModern: 'Leo', element: 'Earth', signElement: 'Fire', stability: 'stable',
    keywords: 'lasting success, inner strength',
    meaning: 'Good fortune built from the ground up. Success that lasts, often after a hard start and largely through your own strength. Very favourable for long undertakings.',
    reflection: 'What are you willing to build slowly?' }),
  f({ id: 'fortuna-minor', name: 'Fortuna Minor', english: 'the Lesser Fortune', pattern: [1, 1, 2, 2], planet: 'Sun',
    signAgrippaRulers: 'Leo', signAgrippaCommon: 'Taurus', signModern: 'Leo', element: 'Fire', signElement: 'Fire', stability: 'mobile',
    keywords: 'quick success, outside help',
    meaning: 'Fortune coming down from above: a swift advantage, usually with help from others. Good for matters that only need to succeed once; less reliable for what must endure.',
    reflection: 'What help is on offer now that may not be later?' }),
  f({ id: 'caput-draconis', name: 'Caput Draconis', english: 'the Head of the Dragon', pattern: [2, 1, 1, 1], planet: 'Lunar nodes',
    signAgrippaRulers: 'Capricorn', signAgrippaCommon: 'Libra', signModern: 'Sagittarius', element: 'Earth', signElement: 'Earth', stability: 'stable',
    keywords: 'threshold, beginning, entry',
    meaning: 'Named for the Moon’s north node. A doorway inwards: beginnings, entries and first steps. Fortunate for starting and for gain, and otherwise much like its company.',
    reflection: 'What is the first step through this door?' }),
  f({ id: 'cauda-draconis', name: 'Cauda Draconis', english: 'the Tail of the Dragon', pattern: [1, 1, 1, 2], planet: 'Lunar nodes',
    signAgrippaRulers: 'Scorpio', signAgrippaCommon: 'Capricorn', signModern: 'Virgo', element: 'Fire', signElement: 'Earth', stability: 'mobile',
    keywords: 'ending, exit, clearing away',
    meaning: 'Named for the Moon’s south node. A doorway outwards: endings and departures. Unwelcome when you hope to begin or keep something, useful when something needs to finish.',
    reflection: 'What has run its course?' }),
];

export const figureById = new Map(FIGURES.map((figure) => [figure.id, figure]));

const key = (p: readonly number[]) => p.join('');
const byPattern = new Map(FIGURES.map((figure) => [key(figure.pattern), figure]));

export function figureFor(pattern: GeomanticPattern): Figure {
  const found = byPattern.get(key(pattern));
  if (!found) throw new Error(`No figure has the pattern ${key(pattern)}`);
  return found;
}

/** Every row swapped between one and two points. */
export function inverseOf(figure: Figure): Figure {
  return figureFor(figure.pattern.map((n) => (n === 1 ? 2 : 1)) as GeomanticPattern);
}

/** The figure read upside down. */
export function reverseOf(figure: Figure): Figure {
  const [a, b, c, d] = figure.pattern;
  return figureFor([d, c, b, a]);
}

export const ROW_NAMES = ['head', 'neck', 'body', 'feet'] as const;
