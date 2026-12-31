import type { Topic } from "./reminders";

export const weakTopics = (topics: Topic[], limit = 60) =>
  topics.filter((t) => t.score !== undefined && t.score < limit).sort((a, b) => a.score! - b.score!);
