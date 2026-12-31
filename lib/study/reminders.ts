import { addDays } from "./dates";

export type Topic = { name: string; due: string; gap: number; score?: number };
const GAPS = [1, 3, 7, 14, 30];

export function review(topic: Topic, remembered: boolean, today: string): Topic {
  const gap = remembered ? GAPS[Math.min(GAPS.indexOf(topic.gap) + 1, GAPS.length - 1)] : GAPS[0];
  return { ...topic, gap, due: addDays(today, gap) };
}

export const dueTopics = (topics: Topic[], today: string) => topics.filter((t) => t.due <= today);

export const removeTopic = (topics: Topic[], name: string) => topics.filter((t) => t.name !== name);
