import type { StudyTopic, TopicScore, StrengthBand } from "./types";

export interface AnswerSignal {
  topicId: string;
  correct: boolean;
  secondsSpent: number;
}

/** User-facing boundaries are deliberately inclusive at 40 and 70. */
export function strengthBand(score: number): StrengthBand {
  if (score < 40) return "Weak";
  if (score <= 70) return "Average";
  return "Strong";
}

export function scoreByTopic(
  topics: StudyTopic[],
  answers: AnswerSignal[],
  examId: string,
  now = new Date(),
): TopicScore[] {
  const signals = new Map<string, AnswerSignal[]>();
  for (const answer of answers) {
    if (!Number.isFinite(answer.secondsSpent) || answer.secondsSpent < 0) continue;
    const topicAnswers = signals.get(answer.topicId) ?? [];
    topicAnswers.push(answer);
    signals.set(answer.topicId, topicAnswers);
  }

  return topics.map(topic => {
    const topicAnswers = signals.get(topic.id) ?? [];
    const correctCount = topicAnswers.filter(answer => answer.correct).length;
    const score = topicAnswers.length === 0 ? 0 : Math.round((correctCount / topicAnswers.length) * 100);
    return {
      topicId: topic.id,
      examId,
      subjectId: topic.subjectId,
      topicName: topic.name,
      subjectName: topic.subjectName,
      score,
      band: strengthBand(score),
      questionsAttempted: topicAnswers.length,
      correctCount,
      accuracy: score,
      averageTimeSeconds: topicAnswers.length
        ? Math.round(topicAnswers.reduce((sum, item) => sum + item.secondsSpent, 0) / topicAnswers.length)
        : 0,
      updatedAt: now.toISOString(),
    };
  });
}

export function rankWeakTopics(scores: TopicScore[], limit = 5): TopicScore[] {
  return [...scores]
    .filter(score => score.questionsAttempted > 0)
    .sort((a, b) => a.score - b.score || b.averageTimeSeconds - a.averageTimeSeconds || a.topicName.localeCompare(b.topicName))
    .slice(0, Math.max(0, limit));
}

export function summarizeAccuracy(answers: AnswerSignal[]) {
  const correct = answers.filter(answer => answer.correct).length;
  const seconds = answers.reduce((sum, answer) => sum + Math.max(0, answer.secondsSpent), 0);
  return {
    questions: answers.length,
    correct,
    accuracy: answers.length ? Math.round((correct / answers.length) * 100) : 0,
    averageSeconds: answers.length ? Math.round(seconds / answers.length) : 0,
  };
}
