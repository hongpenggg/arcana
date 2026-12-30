/** The server's engine: the browser's, plus the source text in `buildContext`. Not imported by any page. */
import { contextFor, engine as browserEngine } from './engine.js';
import { hexagramText } from './text.js';

export const engine: typeof browserEngine = {
  ...browserEngine,
  buildContext: (result) => contextFor(result, hexagramText),
};
