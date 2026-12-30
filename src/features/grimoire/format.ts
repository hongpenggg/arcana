/** Plain-text views of entries: labels, dates and the Markdown export. */
import { getDefinition } from '../../core/definitions.js';
import type { GrimoireEntry, Reflection, ResultSummary, SystemId } from '../../core/types.js';

export const FIT_LABELS: Record<NonNullable<Reflection['fit']>, string> = {
  fitted: 'Fitted',
  partly: 'Partly',
  'did-not-fit': 'Did not fit',
};

export const REFLECTION_FIELDS = [
  ['stoodOut', 'What stood out to you?'],
  ['feeling', 'How did this reading make you feel?'],
  ['action', 'What will you do, if anything?'],
  ['outcome', 'What happened afterwards?'],
] as const;

export const systemName = (id: SystemId): string => getDefinition(id).name;

export const systemsOf = (e: GrimoireEntry): SystemId[] =>
  e.kind === 'reading' ? [e.systemId] : e.readings.map((r) => r.systemId);

export const titleOf = (e: GrimoireEntry): string =>
  e.kind === 'crossroads'
    ? `Crossroads: ${systemsOf(e).map(systemName).join(', ')}`
    : e.dailyDate
      ? 'Daily draw'
      : `${systemName(e.systemId)} reading`;

export const longDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const dateAndTime = (iso: string): string =>
  `${longDate(iso)}, ${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;

const block = (heading: string, body: string | undefined): string[] =>
  body?.trim() ? [`### ${heading}`, '', body.trim(), ''] : [];

export function toMarkdown(
  entries: GrimoireEntry[],
  summaries: ReadonlyMap<string, (ResultSummary | undefined)[]>,
): string {
  const out: string[] = ['# My Grimoire', ''];
  for (const e of entries) {
    const found = summaries.get(e.id) ?? [];
    out.push(`## ${titleOf(e)}, ${dateAndTime(e.createdAt)}`, '');
    out.push(...block('Question', e.question));
    const readings =
      e.kind === 'reading'
        ? [{ systemId: e.systemId, interpretation: e.interpretation }]
        : e.readings;
    readings.forEach((r, i) => {
      const s = found[i];
      const lines = s ? [s.headline, '', ...s.items.map((x) => `- ${x.label}: ${x.value}`)] : [];
      out.push(...block(`What fell: ${systemName(r.systemId)}`, lines.join('\n')));
      out.push(...block('Interpretation', r.interpretation));
    });
    if (e.kind === 'crossroads') out.push(...block('Taken together', e.synthesis));
    else {
      const talk = (e.conversation ?? [])
        .map((t) => `**${t.role === 'user' ? 'You' : 'Answer'}:** ${t.content}`)
        .join('\n\n');
      out.push(...block('Conversation', talk));
    }
    out.push(...block('Notes', e.notes));
    for (const [key, label] of REFLECTION_FIELDS) out.push(...block(label, e.reflection[key]));
    if (e.reflection.fit) out.push(...block('Did it fit?', FIT_LABELS[e.reflection.fit]));
    if (e.tags.length > 0) out.push(...block('Tags', e.tags.join(', ')));
  }
  return out.join('\n');
}

export function download(filename: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
