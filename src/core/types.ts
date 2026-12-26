/**
 * Domain contracts shared by every oracle system.
 *
 * Results store identifiers and structure only, never prose. Meanings are looked up
 * from each system's own data, on the client for display and on the server for prompts,
 * so a request can never smuggle its own "traditional meaning" to the model.
 */

export type SystemId =
  | 'tarot'
  | 'lenormand'
  | 'iching'
  | 'omikuji'
  | 'kaucim'
  | 'geomancy'
  | 'runes';

/** Visual themes. Every system is a room; a few features have rooms of their own. */
export type RoomId = SystemId | 'sanctuary' | 'atlas' | 'games';

export type Classification =
  | 'historical-practice'
  | 'living-tradition'
  | 'modern-interpretive-practice'
  | 'historical-card-game'
  | 'contemporary-adaptation';

export interface SourceRecord {
  id: string;
  title: string;
  author: string;
  year?: string;
  type: 'primary-text' | 'academic' | 'museum' | 'heritage' | 'reference' | 'specialist' | 'editorial';
  url?: string;
  accessed?: string;
  licence?: string;
  /** What in the app relies on this source. */
  supports: string;
  /**
   * How far the source was checked while writing. 'opened': the cited text itself was read.
   * 'summary': only a catalogue record, search result or another work citing it was seen.
   * 'background': cited from general knowledge as further reading. 'own': written for this app.
   */
  basis?: 'opened' | 'summary' | 'background' | 'own';
  /** Known disagreements or limits. */
  notes?: string;
}

export interface OracleMethod {
  id: string;
  name: string;
  description: string;
}

/** Light metadata, bundled eagerly. Keep heavy content out of it. */
export interface OracleSystemDefinition {
  id: SystemId;
  name: string;
  nativeName?: string;
  nativeLang?: string;
  alternateNames: string[];
  classifications: Classification[];
  origin: string;
  period: string;
  culturalContext: string;
  /** What the user handles: "78 illustrated cards", "Six lines, cast from the bottom up". */
  readingType: string;
  tagline: string;
  description: string;
  mechanics: string;
  methods: OracleMethod[];
  editorialNotes: string[];
  sourceIds: string[];
  encyclopediaName: string;
}

/* ---------- Results ---------- */

export interface SpreadPosition {
  name: string;
  description: string;
  /** Optional layout, in card-width / card-height units from the top left. */
  x?: number;
  y?: number;
  /** Laid sideways across another card (Celtic Cross challenge). */
  crossed?: boolean;
}

export interface Spread {
  id: string;
  name: string;
  description: string;
  positions: SpreadPosition[];
  custom?: boolean;
}

export type TarotDeckId = 'rws' | 'marseille';

export interface TarotResult {
  systemId: 'tarot';
  deckId: TarotDeckId;
  /** Snapshot, so a saved reading survives edits to a custom spread. */
  spread: Spread;
  reversalsEnabled: boolean;
  /** cards[i] sits in spread.positions[i]. */
  cards: { cardId: string; reversed: boolean }[];
}

export type LenormandMethod = 'line-3' | 'line-5' | 'grand-tableau' | 'custom-line';

export interface LenormandResult {
  systemId: 'lenormand';
  method: LenormandMethod;
  /** Card numbers 1-36 in the order laid. */
  cards: number[];
  /** Which card stands for the person asking; used by the Grand Tableau. */
  significator?: 28 | 29;
  /** Present for custom lines only. */
  spread?: Spread;
}

export type LineValue = 6 | 7 | 8 | 9;

export interface IChingResult {
  systemId: 'iching';
  method: 'coins' | 'yarrow';
  /** Bottom line first. */
  lines: [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue];
  /** Coins: three 2/3 values per line. Yarrow: the three remainders set aside per line. */
  trace: [number, number, number][];
}

export interface OmikujiResult {
  systemId: 'omikuji';
  collectionId: string;
  number: number;
}

export type JiaobeiOutcome = 'sheng' | 'xiao' | 'yin';

export interface KauCimResult {
  systemId: 'kaucim';
  collectionId: string;
  number: number;
  /** Optional moon-block throws, each block 'flat' or 'round' side up. */
  jiaobei?: { blocks: ['flat' | 'round', 'flat' | 'round']; outcome: JiaobeiOutcome }[];
}

/** Rows head to feet: 1 = single point, 2 = two points. */
export type GeomanticPattern = [1 | 2, 1 | 2, 1 | 2, 1 | 2];

export interface GeomancyResult {
  systemId: 'geomancy';
  /** Points struck for each of the 16 lines; parity gives the four Mothers. All else is derived. */
  strokes: number[];
}

export interface RunesResult {
  systemId: 'runes';
  method: 'one' | 'three' | 'five';
  reversalsEnabled: boolean;
  runes: { runeId: string; reversed: boolean }[];
}

export type OracleResult =
  | TarotResult
  | LenormandResult
  | IChingResult
  | OmikujiResult
  | KauCimResult
  | GeomancyResult
  | RunesResult;

export type ResultOf<S extends SystemId> = Extract<OracleResult, { systemId: S }>;

/* ---------- Engine ---------- */

/** Uniform float in [0, 1). Always seeded; see random.ts. */
export type Rng = () => number;

export interface ResultSummary {
  /** "Hexagram 24, Return, changing to 2, The Receptive". */
  headline: string;
  method: string;
  /** One entry per symbol: position and what fell there. */
  items: { label: string; value: string }[];
  /** Words a Grimoire search should match. */
  searchText: string;
}

export interface OracleEngine<S extends SystemId = SystemId, Options = unknown> {
  systemId: S;
  /** Options for a sensible unattended reading; Crossroads uses this. */
  defaultOptions(): Options;
  generate(options: Options, rng: Rng): ResultOf<S>;
  /** Strict structural and semantic check. Used on the server and when loading or importing. */
  validate(value: unknown): value is ResultOf<S>;
  summarise(result: ResultOf<S>): ResultSummary;
  /** Authoritative facts for the model: what fell, where, and what this tradition says of it. */
  buildContext(result: ResultOf<S>): string;
}

/* ---------- Interpretation ---------- */

export type InterpretationStyle = 'concise' | 'detailed' | 'reflective' | 'practical' | 'traditional';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type InterpretRequest =
  | { kind: 'reading'; result: OracleResult; question?: string; style: InterpretationStyle }
  | {
      kind: 'followup';
      result: OracleResult;
      question?: string;
      interpretation: string;
      history: ChatTurn[];
      message: string;
    }
  | {
      kind: 'crossroads';
      question: string;
      readings: { result: OracleResult; interpretation?: string }[];
    };

export type InterpretErrorCode =
  | 'bad_request'
  | 'too_large'
  | 'rate_limited'
  | 'not_configured'
  | 'upstream_unavailable'
  | 'timeout'
  | 'forbidden'
  | 'method_not_allowed';

export type InterpretResponse =
  | { text: string }
  | { error: { code: InterpretErrorCode; message: string; retryAfter?: number } };

/* ---------- Persistence ---------- */

export interface Reflection {
  stoodOut?: string;
  feeling?: string;
  action?: string;
  /** Written later: what actually happened. */
  outcome?: string;
  /** Honest check against confirmation bias. */
  fit?: 'fitted' | 'partly' | 'did-not-fit';
}

interface EntryBase {
  id: string;
  createdAt: string;
  updatedAt: string;
  question?: string;
  notes: string;
  tags: string[];
  reflection: Reflection;
}

export interface ReadingSession extends EntryBase {
  kind: 'reading';
  systemId: SystemId;
  method: string;
  result: OracleResult;
  /** Hex seed that reproduces the draw. */
  seed: string;
  interpretation?: string;
  style?: InterpretationStyle;
  /** Saved only if the user chooses to keep it. */
  conversation?: ChatTurn[];
  /** Local calendar date, YYYY-MM-DD, when this was the daily draw. */
  dailyDate?: string;
}

export interface CrossroadsSession extends EntryBase {
  kind: 'crossroads';
  question: string;
  readings: { systemId: SystemId; result: OracleResult; seed: string; interpretation?: string }[];
  synthesis?: string;
}

export type GrimoireEntry = ReadingSession | CrossroadsSession;
