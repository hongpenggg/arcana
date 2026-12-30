/**
 * Client registry of oracle systems. Everything heavy is behind a static import() so each
 * system becomes its own chunk. Adding a system = a definition, a folder and one entry here.
 */
import type { ComponentType } from 'react';
import { definitions, getDefinition } from './core/definitions.js';
import type { OracleEngine, OracleSystemDefinition, ResultOf, SystemId } from './core/types.js';

export interface ResultViewProps<S extends SystemId = SystemId> {
  result: ResultOf<S>;
  compact?: boolean;
}

type Module<T> = Promise<{ default: T }>;

export interface SystemEntry<S extends SystemId = SystemId> {
  definition: OracleSystemDefinition;
  loadEngine: () => Promise<OracleEngine<S>>;
  /** Suitable for React.lazy. */
  loadExperience: () => Module<ComponentType>;
  loadResultView: () => Module<ComponentType<ResultViewProps<S>>>;
  loadEncyclopedia: () => Module<ComponentType>;
}

type Loaders<S extends SystemId> = Omit<SystemEntry<S>, 'definition'>;

const loaders: { [S in SystemId]: Loaders<S> } = {
  tarot: {
    loadEngine: () => import('./systems/tarot/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/tarot/Experience.js'),
    loadResultView: () => import('./systems/tarot/ResultView.js'),
    loadEncyclopedia: () => import('./systems/tarot/Encyclopedia.js'),
  },
  lenormand: {
    loadEngine: () => import('./systems/lenormand/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/lenormand/Experience.js'),
    loadResultView: () => import('./systems/lenormand/ResultView.js'),
    loadEncyclopedia: () => import('./systems/lenormand/Encyclopedia.js'),
  },
  iching: {
    loadEngine: () => import('./systems/iching/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/iching/Experience.js'),
    loadResultView: () => import('./systems/iching/ResultView.js'),
    loadEncyclopedia: () => import('./systems/iching/Encyclopedia.js'),
  },
  omikuji: {
    loadEngine: () => import('./systems/omikuji/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/omikuji/Experience.js'),
    loadResultView: () => import('./systems/omikuji/ResultView.js'),
    loadEncyclopedia: () => import('./systems/omikuji/Encyclopedia.js'),
  },
  kaucim: {
    loadEngine: () => import('./systems/kaucim/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/kaucim/Experience.js'),
    loadResultView: () => import('./systems/kaucim/ResultView.js'),
    loadEncyclopedia: () => import('./systems/kaucim/Encyclopedia.js'),
  },
  geomancy: {
    loadEngine: () => import('./systems/geomancy/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/geomancy/Experience.js'),
    loadResultView: () => import('./systems/geomancy/ResultView.js'),
    loadEncyclopedia: () => import('./systems/geomancy/Encyclopedia.js'),
  },
  runes: {
    loadEngine: () => import('./systems/runes/engine.js').then((m) => m.engine),
    loadExperience: () => import('./systems/runes/Experience.js'),
    loadResultView: () => import('./systems/runes/ResultView.js'),
    loadEncyclopedia: () => import('./systems/runes/Encyclopedia.js'),
  },
};

export function getSystem<S extends SystemId>(id: S): SystemEntry<S> {
  return { definition: getDefinition(id), ...loaders[id] };
}

/** In the order the home page shows them. */
export const systems: SystemEntry[] = definitions.map(
  (d) => getSystem(d.id) as unknown as SystemEntry,
);

export function isSystemId(value: unknown): value is SystemId {
  return typeof value === 'string' && Object.hasOwn(loaders, value);
}

/** Engine for a saved or received result, loaded on demand. */
export function loadEngineFor(id: SystemId): Promise<OracleEngine> {
  return loaders[id].loadEngine() as unknown as Promise<OracleEngine>;
}
