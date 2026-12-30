/** Builds the message list for the model. The system message is written here and only here. */
import type { InterpretRequest, OracleResult, SystemId } from '../../src/core/types.js';
import { engines } from '../engines.js';
import { CROSSROADS_MAX_TOKENS, crossroadsPrompt } from './crossroads.js';
import { geomancyPrompt } from './geomancy.js';
import { ichingPrompt } from './iching.js';
import { kaucimPrompt } from './kaucim.js';
import { lenormandPrompt } from './lenormand.js';
import { omikujiPrompt } from './omikuji.js';
import { runesPrompt } from './runes.js';
import { SHARED_RULES, STYLES, wrap } from './shared.js';
import { tarotPrompt } from './tarot.js';

export const systemPrompts: Record<SystemId, string> = {
  tarot: tarotPrompt,
  lenormand: lenormandPrompt,
  iching: ichingPrompt,
  omikuji: omikujiPrompt,
  kaucim: kaucimPrompt,
  geomancy: geomancyPrompt,
  runes: runesPrompt,
};

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface Prompt {
  messages: Message[];
  maxTokens: number;
}

const facts = (result: OracleResult): string =>
  wrap('reading_facts', engines[result.systemId].buildContext(result));

const asked = (question: string | undefined): string =>
  question ? wrap('querent_question', question) : 'No question was asked; this is a general reading.';

const FOLLOWUP = `You are now answering a follow-up about the reading you already interpreted. Answer the message directly in at most 300 words, staying with the same result. If asked to draw again or change the reading, explain that a new reading is made in the app.`;

export function buildPrompt(request: InterpretRequest): Prompt {
  if (request.kind === 'crossroads') {
    const rules = request.readings.map((r) => systemPrompts[r.result.systemId]);
    const blocks = request.readings.map((r) =>
      [
        `System: ${r.result.systemId}`,
        facts(r.result),
        r.interpretation ? wrap('earlier_interpretation', r.interpretation) : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    return {
      maxTokens: CROSSROADS_MAX_TOKENS,
      messages: [
        { role: 'system', content: [SHARED_RULES, ...rules, crossroadsPrompt].join('\n\n') },
        {
          role: 'user',
          content: [asked(request.question), ...blocks, 'Compare these readings.'].join('\n\n'),
        },
      ],
    };
  }

  const system = [SHARED_RULES, systemPrompts[request.result.systemId]];
  const opening = [asked(request.question), facts(request.result)].join('\n\n');

  if (request.kind === 'reading') {
    const style = STYLES[request.style];
    return {
      maxTokens: style.maxTokens,
      messages: [
        { role: 'system', content: [...system, style.instructions].join('\n\n') },
        { role: 'user', content: `${opening}\n\nInterpret this reading.` },
      ],
    };
  }

  return {
    maxTokens: 2000,
    messages: [
      { role: 'system', content: [...system, FOLLOWUP].join('\n\n') },
      { role: 'user', content: `${opening}\n\nInterpret this reading.` },
      { role: 'assistant', content: request.interpretation },
      ...request.history.map((t): Message =>
        t.role === 'user'
          ? { role: 'user', content: wrap('querent_message', t.content) }
          : { role: 'assistant', content: t.content },
      ),
      { role: 'user', content: wrap('querent_message', request.message) },
    ],
  };
}
