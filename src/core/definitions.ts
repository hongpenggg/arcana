/**
 * Eager, light metadata for every system. Heavy content lives in src/systems/<id>.
 * The dates and history lines were rechecked on 2026-12-29 against the English Wikipedia
 * articles on each practice and Gutenberg's Tacitus; they are Arcana's editorial summary.
 */
import type { OracleSystemDefinition, SystemId } from './types.js';

export const definitions: OracleSystemDefinition[] = [
  {
    id: 'tarot',
    name: 'Tarot',
    alternateNames: ['Tarocchi', 'Tarock'],
    classifications: ['historical-card-game', 'modern-interpretive-practice'],
    origin: 'Northern Italy; occult reading from France and Britain',
    period: 'Cards from the fifteenth century; divinatory use from the late eighteenth',
    culturalContext:
      'Tarot began as a card game played with a suit of trumps. Writers in eighteenth-century France attached occult meanings to it, and British occultists developed those into the decks most readers use today.',
    readingType: '78 illustrated cards',
    tagline: 'Seventy-eight cards, laid in positions that each ask something.',
    description:
      'Draw cards into a spread and read each one against its position and its neighbours. The meanings shown are those of the modern reading tradition.',
    mechanics:
      'The whole deck is shuffled and cards are dealt into the positions of a spread without replacement. If reversals are on, each card may also land upside down.',
    methods: [
      { id: 'single', name: 'One card', description: 'A single card for a focus or a day.' },
      { id: 'three-card', name: 'Three cards', description: 'Three related positions.' },
      { id: 'celtic-cross', name: 'Celtic Cross', description: 'Ten positions around a situation.' },
      { id: 'custom', name: 'Your own spread', description: 'Positions you name yourself.' },
    ],
    editorialNotes: [
      'There is no evidence that tarot comes from ancient Egypt or any secret priesthood; that story dates from the eighteenth century.',
      'Card meanings differ between authors and decks. Those here are one reading tradition, not fixed facts.',
    ],
    sourceIds: ['core-dummett-game', 'core-wicked-pack', 'core-waite-key'],
    encyclopediaName: 'The cards',
  },
  {
    id: 'lenormand',
    name: 'Lenormand',
    alternateNames: ['Petit Lenormand'],
    classifications: ['historical-card-game', 'modern-interpretive-practice'],
    origin: 'German-speaking Europe',
    period: 'Cards from about 1799; decks named for Lenormand after her death in 1843',
    culturalContext:
      'The 36 pictures descend from a German parlour game, the Game of Hope. Publishers later sold the deck under the name of the Paris fortune-teller Marie-Anne Lenormand, who died in 1843 and did not design it.',
    readingType: '36 small picture cards, read in combination',
    tagline: 'Plain pictures that make sentences when they sit together.',
    description:
      'Lenormand reads cards as a group: the Ship beside the Letter says something neither says alone. There are no reversals.',
    mechanics:
      'The 36 cards are shuffled and laid without replacement in a line or in the Grand Tableau, which uses the whole deck.',
    methods: [
      { id: 'line-3', name: 'Line of three', description: 'A short sentence of cards.' },
      { id: 'line-5', name: 'Line of five', description: 'A longer line with a centre.' },
      { id: 'grand-tableau', name: 'Grand Tableau', description: 'All 36 cards at once.' },
      { id: 'custom-line', name: 'Your own line', description: 'Positions you name yourself.' },
    ],
    editorialNotes: [
      'Combination meanings vary widely between national schools and teachers.',
    ],
    sourceIds: ['core-hechtel-game', 'core-wicked-pack'],
    encyclopediaName: 'The 36 cards',
  },
  {
    id: 'iching',
    name: 'I Ching',
    nativeName: '易經',
    nativeLang: 'zh-Hant',
    alternateNames: ['Yijing', 'Book of Changes', 'Zhouyi'],
    classifications: ['historical-practice', 'living-tradition'],
    origin: 'China',
    period: 'Core text from the Western Zhou period, about three thousand years ago',
    culturalContext:
      'A divination manual that became one of the Confucian classics and a central work of Chinese philosophy. It is still consulted and studied across East Asia and beyond.',
    readingType: 'Six lines, cast from the bottom up',
    tagline: 'Six lines, some of them already on the move.',
    description:
      'Cast a hexagram, then read its judgment, its lines, and the second hexagram formed when the moving lines change.',
    mechanics:
      'Each line comes out as 6, 7, 8 or 9. Old yin (6) and old yang (9) are moving lines that turn into their opposites. Three coins and the yarrow-stalk procedure give these four values with different odds.',
    methods: [
      { id: 'coins', name: 'Three coins', description: 'Six throws of three coins.' },
      { id: 'yarrow', name: 'Yarrow stalks', description: 'The older, slower division of stalks.' },
    ],
    editorialNotes: [
      'Summaries here are Arcana editorial paraphrase and do not replace a full translation with commentary.',
      'The yarrow procedure follows the later reconstruction of a method only outlined in the early commentaries.',
    ],
    sourceIds: ['core-smith-yijing'],
    encyclopediaName: 'The 64 hexagrams',
  },
  {
    id: 'omikuji',
    name: 'Omikuji',
    nativeName: 'おみくじ',
    nativeLang: 'ja',
    alternateNames: ['Mikuji'],
    classifications: ['living-tradition', 'contemporary-adaptation'],
    origin: 'Japan',
    period: 'Numbered temple lots from the medieval period; widespread in the Edo period',
    culturalContext:
      'Paper fortunes drawn at Buddhist temples and Shinto shrines. Wording, ranks and custom differ from one institution to the next.',
    readingType: 'A numbered stick and its paper slip',
    tagline: 'Shake the box, take the slip the number names.',
    description:
      'Draw a numbered stick and read the slip that goes with it, with its overall rank and notes on particular matters.',
    mechanics: 'One number is drawn at random from the collection, and its slip is shown.',
    methods: [{ id: 'draw', name: 'Draw a slip', description: 'One stick from the box.' }],
    editorialNotes: [
      'This is a digital adaptation. It is not issued by any temple or shrine.',
      'The order of the ranks varies between temples and shrines.',
    ],
    sourceIds: ['core-reader-tanabe', 'core-strickmann-oracle'],
    encyclopediaName: 'Fortunes and ranks',
  },
  {
    id: 'kaucim',
    name: 'Kau Cim',
    nativeName: '求籤',
    nativeLang: 'zh-Hant',
    alternateNames: ['Qiuqian', 'Lingqian', 'Chinese fortune sticks'],
    classifications: ['living-tradition', 'contemporary-adaptation'],
    origin: 'China; practised in Hong Kong, Taiwan and Chinese communities abroad',
    period: 'Temple lot poems in use since at least the Song dynasty',
    culturalContext:
      'A temple practice: a worshipper asks a deity, shakes a cylinder until one stick falls, and reads the matching poem, often with help from a temple interpreter. Each temple and deity has its own set.',
    readingType: 'A cylinder of numbered sticks and their poems',
    tagline: 'One stick works its way out of the cylinder.',
    description:
      'Shake until a stick falls, confirm it with moon blocks if you wish, and read its entry.',
    mechanics:
      'One number is drawn at random from the collection. Moon blocks, if used, land in one of three patterns: one flat and one round, both flat, or both round.',
    methods: [{ id: 'shake', name: 'Shake the cylinder', description: 'One stick from the set.' }],
    editorialNotes: [
      'This is a digital adaptation and cannot stand in for asking at a temple.',
      'No single set of Kau Cim poems is universal.',
    ],
    sourceIds: ['core-strickmann-oracle'],
    encyclopediaName: 'The sticks',
  },
  {
    id: 'geomancy',
    name: 'Geomancy',
    nativeName: 'علم الرمل',
    nativeLang: 'ar',
    alternateNames: ['Ilm al-raml', 'Science of the sand'],
    classifications: ['historical-practice', 'living-tradition'],
    origin: 'The Arabic-speaking world, later Latin Europe',
    period: 'Established in Arabic by the medieval period; in Latin from the twelfth century',
    culturalContext:
      'Marks made in sand or on paper are reduced to figures of four rows. The art travelled from the Islamic world into Europe, where it was tied to astrology, and related practices continue in parts of Africa and the Middle East.',
    readingType: 'Sixteen lines of points, built into a shield chart',
    tagline: 'Strike the sand, count odd and even, and a chart unfolds.',
    description:
      'Make sixteen rows of points. Four Mothers come from your marks; the Daughters, Nieces, Witnesses and Judge follow by fixed rules.',
    mechanics:
      'Each row of points is reduced to one (odd) or two (even). Sixteen rows make four Mothers, and every other figure is calculated from them.',
    methods: [{ id: 'shield', name: 'Shield chart', description: 'Mothers through to the Judge.' }],
    editorialNotes: [
      'This app follows the Latin European figure names and chart. Arabic and other traditions name and read the figures differently.',
    ],
    sourceIds: ['core-savage-smith', 'core-skinner-geomancy'],
    encyclopediaName: 'The sixteen figures',
  },
  {
    id: 'runes',
    name: 'Runes',
    nativeName: 'ᚠᚢᚦᚨᚱᚲ',
    nativeLang: 'gem-Runr',
    alternateNames: ['Rune casting', 'Elder Futhark'],
    classifications: ['modern-interpretive-practice'],
    origin: 'Germanic-speaking Europe; divinatory system modern',
    period: 'Script attested from the second century, possibly earlier; this way of casting is modern',
    culturalContext:
      'Runes were alphabets used to write Germanic languages. No surviving source explains how, or whether, they were cast to answer questions. The meanings used by readers today are modern.',
    readingType: '24 stones or staves marked with the Elder Futhark',
    tagline: 'An old alphabet, read in a modern way.',
    description:
      'Draw runes from the bag and read them against their positions. The rune names are partly reconstructed; the divinatory meanings are modern.',
    mechanics:
      'Runes are drawn without replacement. If reversals are on, runes that look different upside down may land reversed.',
    methods: [
      { id: 'one', name: 'One rune', description: 'A single focus.' },
      { id: 'three', name: 'Three runes', description: 'Three related positions.' },
      { id: 'five', name: 'Five runes', description: 'A wider view.' },
    ],
    editorialNotes: [
      'Runic divination as practised here is a modern reconstruction, not a recovered ancient rite.',
      'Elder Futhark names are reconstructed mainly from later rune poems.',
    ],
    sourceIds: ['core-barnes-runes', 'core-tacitus-germania'],
    encyclopediaName: 'The 24 runes',
  },
];

const byId = new Map(definitions.map((d) => [d.id, d]));

export function getDefinition(id: SystemId): OracleSystemDefinition {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown oracle system: ${id}`);
  return found;
}
