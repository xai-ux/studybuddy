import { addDays } from "date-fns";
import { demoTopics, examCatalog, subjectsForExam, topicsForExam } from "./catalog";
import { buildRoadmap } from "./roadmap";
import type { DemoState, MockAttempt, RoadmapDay, StudentProfile, TopicScore } from "./types";

export const DEMO_STORAGE_KEY = "studypilot.demo.v1";

function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function sampleScores(examId: string, now: Date): TopicScore[] {
  const topics = demoTopics.filter(topic => topic.examId === examId);
  const subjectOrder = new Map(Array.from(new Set(topics.map(topic => topic.subjectId))).map((id, index) => [id, index]));
  return topics.map((topic, index) => {
    const score = 34 + ((index * 17 + (subjectOrder.get(topic.subjectId) ?? 0) * 21 + (topic.sortOrder * 9)) % 61);
    const attempted = 5;
    const correct = Math.round((score / 100) * attempted);
    const rounded = Math.round((correct / attempted) * 100);
    const band = rounded < 40 ? "Weak" : rounded <= 70 ? "Average" : "Strong";
    return {
      topicId: topic.id,
      examId,
      subjectId: topic.subjectId,
      topicName: topic.name,
      subjectName: topic.subjectName,
      score: rounded,
      band,
      questionsAttempted: attempted,
      correctCount: correct,
      accuracy: rounded,
      averageTimeSeconds: 40 + ((index * 13) % 51),
      updatedAt: now.toISOString(),
    };
  });
}

function exampleAttempts(today: Date, examId: string): MockAttempt[] {
  if (examId !== "jee-main" && examId !== "cbse-class-12") return [];
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index - 6);
    const questions = 10;
    const correct = 4 + index;
    return {
      id: `sample-attempt-${examId}-${index}`,
      examId,
      subjectId: "physics",
      name: index === 6 ? "Weekly check-in" : "Topic practice",
      source: "built_in",
      questionCount: questions,
      correctCount: correct,
      score: correct * 10,
      accuracy: correct * 10,
      durationSeconds: 660 + index * 24,
      averageTimePerQuestion: Math.round((660 + index * 24) / questions),
      takenAt: date.toISOString(),
    };
  });
}

export function createDemoState(now = new Date(), examId = "jee-main"): DemoState {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = localDateKey(addDays(today, 42));
  const profile: StudentProfile = {
    id: "demo-student",
    displayName: "Aarav",
    examId,
    classLevel: examCatalog.find(exam => exam.id === examId)?.classLevels?.[0] ?? "",
    targetDate,
    dailyMinutes: 120,
    timezone: "Asia/Kolkata",
    balanceByStrength: true,
    subjectConfidence: Object.fromEntries(subjectsForExam(examId).map(subject => [subject.id, 3])),
    onboarded: true,
  };
  const topicScores = demoTopics.some(topic => topic.examId === examId) ? sampleScores(examId, now) : [];
  const roadmap = buildRoadmap({
    examId,
    targetDate,
    dailyMinutes: profile.dailyMinutes,
    topics: topicsForExam(examId),
    scores: topicScores,
    startDate: localDateKey(addDays(today, -6)),
  });

  // These are unmistakably sample check-ins, not a claim about the current user.
  roadmap.slice(0, 6).forEach(day => {
    const exampleTask = day.tasks.find(task => task.type === "learn" || task.type === "revision");
    if (exampleTask) exampleTask.status = "completed";
  });
  const todayDay = roadmap.find(day => day.date === localDateKey(today));
  const firstTask = todayDay?.tasks[0];
  if (firstTask) firstTask.status = "completed";

  return {
    profile,
    topicScores,
    tasks: roadmap.flatMap(day => day.tasks),
    attempts: exampleAttempts(today, examId),
    completedTaskIds: roadmap.flatMap(day => day.tasks).filter(task => task.status === "completed").map(task => task.id),
    selectedExamId: examId,
    selectedSubjectId: subjectsForExam(examId)[0]?.id ?? "",
    updatedAt: now.toISOString(),
  };
}

export function rebuildDemoPlan(state: DemoState, now = new Date()): DemoState {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = state.profile.targetDate || localDateKey(addDays(today, 42));
  const examTopics = topicsForExam(state.profile.examId);
  const scores = state.topicScores.filter(score => score.examId === state.profile.examId);
  const days = buildRoadmap({
    examId: state.profile.examId,
    targetDate: end,
    dailyMinutes: state.profile.dailyMinutes,
    topics: examTopics,
    scores,
    balanceByStrength: state.profile.balanceByStrength,
    subjectConfidence: state.profile.subjectConfidence,
    startDate: localDateKey(today),
  });
  const todayKey = localDateKey(today);
  return {
    ...state,
    tasks: [...state.tasks.filter(task => task.date < todayKey), ...days.flatMap(day => day.tasks)],
    selectedExamId: state.profile.examId,
    selectedSubjectId: subjectsForExam(state.profile.examId)[0]?.id ?? "",
    updatedAt: now.toISOString(),
  };
}

export function createDemoPlan(profile: StudentProfile, scores: TopicScore[], now = new Date()): RoadmapDay[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return buildRoadmap({
    examId: profile.examId,
    targetDate: profile.targetDate || localDateKey(addDays(today, 42)),
    dailyMinutes: profile.dailyMinutes,
    topics: topicsForExam(profile.examId),
    scores: scores.filter(score => score.examId === profile.examId),
    balanceByStrength: profile.balanceByStrength,
    subjectConfidence: profile.subjectConfidence,
    startDate: localDateKey(today),
  });
}

export function loadDemoState(): DemoState {
  if (typeof window === "undefined") return createDemoState();
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createDemoState();
    const saved = JSON.parse(raw) as Partial<DemoState>;
    const examId = String(saved.profile?.examId ?? "");
    if (!examCatalog.some(exam => exam.id === examId) || !Array.isArray(saved.topicScores) || !Array.isArray(saved.tasks)) {
      return createDemoState();
    }
    return {
      ...createDemoState(),
      ...saved,
      profile: { ...createDemoState().profile, ...saved.profile },
      attempts: Array.isArray(saved.attempts) ? saved.attempts.slice(-30) : createDemoState().attempts,
      completedTaskIds: Array.isArray(saved.completedTaskIds) ? saved.completedTaskIds : [],
    };
  } catch {
    return createDemoState();
  }
}

export function saveDemoState(state: DemoState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({ ...state, updatedAt: new Date().toISOString() }));
    return true;
  } catch {
    return false;
  }
}

export function resetDemoState(): DemoState {
  if (typeof window !== "undefined") window.localStorage.removeItem(DEMO_STORAGE_KEY);
  return createDemoState();
}

export function calculateStreak(tasks: DemoState["tasks"], now = new Date()): number {
  const completedDates = new Set(tasks.filter(task => task.status === "completed").map(task => task.date));
  let streak = 0;
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  while (completedDates.has(localDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
