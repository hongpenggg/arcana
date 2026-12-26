/** Every engine, imported statically so the function bundle contains them all. */
import { engine as geomancy } from '../src/systems/geomancy/engine.js';
import { engine as iching } from '../src/systems/iching/context.js';
import { engine as kaucim } from '../src/systems/kaucim/engine.js';
import { engine as lenormand } from '../src/systems/lenormand/engine.js';
import { engine as omikuji } from '../src/systems/omikuji/engine.js';
import { engine as runes } from '../src/systems/runes/engine.js';
import { engine as tarot } from '../src/systems/tarot/engine.js';
import type { OracleEngine, SystemId } from '../src/core/types.js';

export const engines = {
  tarot,
  lenormand,
  iching,
  omikuji,
  kaucim,
  geomancy,
  runes,
} as unknown as Record<SystemId, OracleEngine>;
