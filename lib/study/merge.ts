import type { Topic } from "./reminders";

export type Scored = { topicName: string; score: number };

/** Test scores from the app replace hand-typed scores for the same topic. */
export function mergeScores(topics: Topic[], scored: Scored[], today: string): Topic[] {
  const byName = new Map(topics.map((t) => [t.name, t]));
  for (const s of scored) {
    const old = byName.get(s.topicName) ?? { name: s.topicName, due: "9999-12-31", gap: 1 };
    byName.set(s.topicName, { ...old, score: Math.round(s.score) });
  }
  return [...byName.values()];
}

export function scheduleWeak(topics: Topic[], weak: Topic[], today: string): Topic[] {
  const scheduled = new Set(topics.filter((t) => t.due !== "9999-12-31").map((t) => t.name));
  const added = weak.filter((t) => !scheduled.has(t.name)).map((t) => ({ ...t, due: today, gap: 1 }));
  const names = new Set(added.map((t) => t.name));
  return [...topics.filter((t) => !names.has(t.name)), ...added];
}
