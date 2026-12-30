import { creatures } from './creatures.js';
import { nature } from './nature.js';
import { objects } from './objects.js';
import { places } from './places.js';
import { sky } from './sky.js';
import type { AtlasSymbol } from './types.js';

export * from './types.js';

export const symbols: AtlasSymbol[] = [...sky, ...nature, ...creatures, ...objects, ...places].sort((a, b) =>
  a.name.localeCompare(b.name),
);
