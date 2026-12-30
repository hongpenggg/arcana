/** Quiet learning progress: which items have been answered correctly. Never counts readings. */
import { getProgress, markCompleted, recordAttempt, setProgressData } from '../../storage/progress.js';
import type { Topic } from './quiz.js';

const key = (topic: Pick<Topic, 'id'>) => `learn:${topic.id}`;

export interface TopicProgress {
  known: string[];
  earned: boolean;
}

export async function topicProgress(topic: Topic): Promise<TopicProgress> {
  const record = await getProgress(key(topic));
  const stored = record?.data?.known;
  const known = Array.isArray(stored) ? topic.items.filter((id) => stored.includes(id)) : [];
  return { known, earned: record?.completed ?? false };
}

export async function recordAnswer(topic: Topic, itemId: string, correct: boolean): Promise<TopicProgress> {
  const before = await topicProgress(topic);
  await recordAttempt(key(topic), correct);
  if (!correct || before.known.includes(itemId)) return before;
  const known = [...before.known, itemId];
  await setProgressData(key(topic), { known });
  const earned = before.earned || known.length === topic.items.length;
  if (earned && !before.earned) await markCompleted(key(topic));
  return { known, earned };
}

export async function resetProgress(topics: Topic[]): Promise<void> {
  for (const topic of topics) {
    await setProgressData(key(topic), { known: [] });
    await markCompleted(key(topic), false);
  }
}
