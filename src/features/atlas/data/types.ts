import type { SystemId } from '../../../core/types.js';

export const CATEGORIES = {
  celestial: 'Sky and light',
  nature: 'Land, water and plants',
  animal: 'Animals and beings',
  object: 'Objects',
  place: 'Places and passages',
  form: 'Forms and numbers',
} as const;
export type CategoryId = keyof typeof CATEGORIES;

export const TRADITIONS = {
  tarot: 'Tarot',
  lenormand: 'Lenormand',
  iching: 'I Ching',
  runes: 'Runes',
  geomancy: 'Geomancy',
  chinese: 'Chinese culture',
  japanese: 'Japanese tradition',
  egyptian: 'Ancient Egypt',
  mesopotamian: 'Ancient Mesopotamia',
  classical: 'Greece and Rome',
  biblical: 'Jewish and Christian',
} as const;
export type TraditionId = keyof typeof TRADITIONS;

export interface View {
  tradition: TraditionId;
  text: string;
  sourceIds: string[];
  /** Where scholars or schools disagree. */
  disputed?: string;
}

export interface Connection {
  systemId: SystemId;
  entryId: string;
  note: string;
}

export interface AtlasSymbol {
  slug: string;
  name: string;
  altNames: string[];
  category: CategoryId;
  description: string;
  history: string;
  contexts: string[];
  period: string;
  views: View[];
  /** Traditions with no real use of the symbol, said plainly. */
  absent?: string;
  connections: Connection[];
  related: string[];
  /** Sources for the history note; each view carries its own as well. */
  sourceIds: string[];
}
