// STUB: wave 2 replaces this file
import type { OracleEngine } from '../../core/types.js';

const missing = (): never => {
  throw new Error('The iching engine has not been built yet.');
};

export const engine: OracleEngine<'iching'> = {
  systemId: 'iching',
  defaultOptions: () => undefined,
  generate: missing,
  validate: (value): value is never => {
    void value;
    return false;
  },
  summarise: missing,
  buildContext: missing,
};
