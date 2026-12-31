import { addDays } from "date-fns";
import type { RequestAccount } from "./supabase";
import { demoTopics, examCatalog, subjectCatalog, subjectsForExam, topicsForExam } from "../catalog";
import { buildRoadmap, rescheduleMissedTasks } from "../roadmap";
import { scoreByTopic, summarizeAccuracy } from "../scoring";
import type { DemoState, MockAttempt, RoadmapDay, StudentProfile, StudyTask, TopicScore } from "../types";

export class PersistenceError extends Error {
  status = 500;
  constructor(message: string) { super(message); this.name = "PersistenceError"; }
}

function databaseError(message: string, error?: { message?: string } | null): never {
  if (error) console.error(`StudyPilot database operation failed: ${message}`, error.message);
  throw new PersistenceError(message);
}

export function localDateKey(date = new Date(), timezone = "Asia/Kolkata"): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (key: string) => parts.find(part => part.type === key)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function safeName(value: unknown): string {
  return typeof value === "string" ? value.slice(0, 100) : "";
}

function toProfile(row: Record<string, unknown>, subjectIds: string[]): StudentProfile {
  return {
    id: String(row.id),
    displayName: safeName(row.display_name),
    examId: String(row.exam_id ?? ""),
    classLevel: String(row.class_level ?? ""),
    targetDate: String(row.target_date ?? ""),
    dailyMinutes: Number(row.daily_minutes ?? 120),
    timezone: String(row.timezone ?? "Asia/Kolkata"),
    subjectIds,
    onboarded: Boolean(row.onboarded_at),
  };
}

function topicScoreFromRow(row: Record<string, unknown>, examId: string): TopicScore | null {
  const topic = topicsForExam(examId).find(item => item.id === row.topic_id);
  if (!topic) return null;
  const score = Math.round(Number(row.score));
  const attempted = Number(row.questions_attempted ?? 0);
  const correct = Number(row.correct_count ?? 0);
  return {
    topicId: topic.id, examId, subjectId: topic.subjectId, topicName: topic.name, subjectName: topic.subjectName,
    score, band: score < 40 ? "Weak" : score <= 70 ? "Average" : "Strong",
    questionsAttempted: attempted, correctCount: correct, accuracy: attempted ? Math.round(correct / attempted * 100) : 0,
    averageTimeSeconds: Math.round(Number(row.average_time_seconds ?? 0)), updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function taskFromRows(row: Record<string, unknown>, day: { plan_date?: string } | undefined): StudyTask {
  const topic = topicsForExam(String(row.exam_id ?? "")).find(item => item.id === row.topic_id);
  const materials = Array.isArray(row.materials) ? row.materials : [];
  return {
    id: String(row.id), dayId: String(row.roadmap_day_id ?? ""), date: String(day?.plan_date ?? ""),
    examId: String(row.exam_id ?? ""), topicId: typeof row.topic_id === "string" ? row.topic_id : undefined,
    topicName: topic?.name ?? undefined, subjectName: topic?.subjectName ?? undefined, title: String(row.title ?? "Study task"),
    type: row.task_type as StudyTask["type"], estimatedMinutes: Number(row.estimated_minutes ?? 20),
    questionCount: row.question_count == null ? undefined : Number(row.question_count),
    status: row.status as StudyTask["status"], rescheduledFrom: row.rescheduled_from ? String(row.rescheduled_from) : undefined,
    resourceIds: materials.filter((item): item is string => typeof item === "string"),
  };
}

function mockAttemptFromRow(row: Record<string, unknown>, sourceOverride?: MockAttempt["source"]): MockAttempt {
  return {
    id: String(row.id), examId: String(row.exam_id), subjectId: typeof row.subject_id === "string" ? row.subject_id : undefined,
    name: String(row.name ?? "Practice test"), source: sourceOverride ?? (row.source as MockAttempt["source"]),
    questionCount: Number(row.question_count ?? 0), correctCount: Number(row.correct_count ?? 0),
    score: Number(row.score ?? 0), accuracy: Number(row.accuracy ?? 0), durationSeconds: Number(row.duration_seconds ?? 0),
    averageTimePerQuestion: Number(row.average_time_per_question ?? 0), takenAt: String(row.taken_at ?? row.completed_at ?? row.created_at ?? new Date().toISOString()),
  };
}

function studyTasksForPlan(account: RequestAccount, profile: StudentProfile, scores: TopicScore[]) {
  const selected = profile.subjectIds?.length ? new Set(profile.subjectIds) : undefined;
  const topics = topicsForExam(profile.examId).filter(topic => !selected || selected.has(topic.subjectId));
  if (!topics.length) throw new PersistenceError("Choose at least one subject to build a study roadmap.");
  return buildRoadmap({
    examId: profile.examId,
    targetDate: profile.targetDate,
    dailyMinutes: profile.dailyMinutes,
    topics,
    scores: scores.filter(score => score.examId === profile.examId && (!selected || selected.has(score.subjectId))),
    startDate: localDateKey(new Date(), profile.timezone),
  });
}

async function ensureTopicRows(account: RequestAccount, examId: string) {
  const topics = topicsForExam(examId);
  const selectedSubjectIds = new Set(subjectsForExam(examId).map(subject => subject.id));
  const subjectRows = subjectCatalog.filter(subject => selectedSubjectIds.has(subject.id)).map(subject => ({
    id: subject.id,
    name: subject.name,
    slug: subject.slug,
    color: subject.color,
  }));
  if (subjectRows.length) {
    const { error } = await account.db.from("subjects").upsert(subjectRows, { onConflict: "id", ignoreDuplicates: true });
    if (error) databaseError("Could not prepare this exam's subjects.", error);
  }
  const topicRows = topics.map(topic => ({ id: topic.id, subject_id: topic.subjectId, name: topic.name, description: topic.description, sort_order: topic.sortOrder }));
  if (topicRows.length) {
    const { error } = await account.db.from("topics").upsert(topicRows, { onConflict: "id", ignoreDuplicates: true });
    if (error) databaseError("Could not prepare this exam's topic list.", error);
    const examRows = topics.map(topic => ({ exam_id: topic.examId, topic_id: topic.id, sort_order: topic.sortOrder }));
    const { error: mappingError } = await account.db.from("exam_topics").upsert(examRows, { onConflict: "exam_id,topic_id", ignoreDuplicates: true });
    if (mappingError) databaseError("Could not connect this exam with its topics.", mappingError);
  }
}

export async function saveAccountProfile(account: RequestAccount, profile: StudentProfile): Promise<void> {
  const exam = examCatalog.find(item => item.id === profile.examId);
  if (!exam) throw new PersistenceError("Choose a supported exam pathway.");
  const validSubjects = new Set(exam.subjects);
  const subjectIds = [...new Set(profile.subjectIds ?? [])].filter(id => validSubjects.has(id));
  if (!subjectIds.length) throw new PersistenceError("Select at least one subject before saving your plan.");
  await ensureTopicRows(account, profile.examId);

  const { error } = await account.db.from("profiles").upsert({
    id: account.userId,
    display_name: safeName(profile.displayName),
    exam_id: profile.examId,
    class_level: profile.classLevel.slice(0, 40),
    target_date: profile.targetDate,
    daily_minutes: profile.dailyMinutes,
    timezone: profile.timezone,
    onboarded_at: profile.onboarded ? new Date().toISOString() : null,
  }, { onConflict: "id" });
  if (error) databaseError("Could not save your student profile.", error);

  const { error: removeError } = await account.db.from("profile_subjects").delete().eq("user_id", account.userId);
  if (removeError) databaseError("Could not update selected subjects.", removeError);
  const rows = subjectIds.map(subject_id => ({ user_id: account.userId, subject_id }));
  const { error: insertError } = await account.db.from("profile_subjects").insert(rows);
  if (insertError) databaseError("Could not save selected subjects.", insertError);
}

async function selectTopicScores(account: RequestAccount, examId: string): Promise<TopicScore[]> {
  const { data, error } = await account.db.from("topic_scores").select("*").eq("user_id", account.userId).eq("exam_id", examId);
  if (error) databaseError("Could not load topic scores.", error);
  return (data ?? []).flatMap((row: Record<string, unknown>) => {
    const score = topicScoreFromRow(row, examId);
    return score ? [score] : [];
  });
}

interface ExistingDay { id: string; plan_date: string; title: string; is_revision: boolean; is_mock_test: boolean }
interface ExistingTask extends Record<string, unknown> { roadmap_day_id: string; status: string }

async function loadScheduleRows(account: RequestAccount, examId: string) {
  const [daysResult, tasksResult] = await Promise.all([
    account.db.from("roadmap_days").select("id,plan_date,title,is_revision,is_mock_test").eq("user_id", account.userId).eq("exam_id", examId).order("plan_date", { ascending: true }).limit(1500),
    account.db.from("study_tasks").select("*").eq("user_id", account.userId).eq("exam_id", examId).order("created_at", { ascending: false }).limit(5000),
  ]);
  if (daysResult.error) databaseError("Could not load your roadmap dates.", daysResult.error);
  if (tasksResult.error) databaseError("Could not load study tasks.", tasksResult.error);
  return { days: (daysResult.data ?? []) as ExistingDay[], tasks: (tasksResult.data ?? []) as ExistingTask[] };
}

function preservePastUnfinished(days: ExistingDay[], tasks: ExistingTask[], today: string, examId: string): RoadmapDay[] {
  const map = new Map(days.map(day => [day.id, day]));
  return days.filter(day => day.plan_date < today).flatMap(day => {
    const openTasks = tasks.filter(task => task.roadmap_day_id === day.id && task.status !== "completed" && task.status !== "skipped");
    if (!openTasks.length) return [];
    return [{
      id: day.id, date: day.plan_date, title: day.title, isRevision: day.is_revision, isMockTest: day.is_mock_test,
      tasks: openTasks.map(task => taskFromRows(task, day)),
    }];
  });
}

function taskIdentity(date: string, type: string, topicId: unknown, title: string): string {
  return `${date}|${type}|${String(topicId ?? "")}|${title}`;
}

export async function persistRoadmap(account: RequestAccount, profile: StudentProfile, scores: TopicScore[]): Promise<void> {
  if (!profile.examId || !profile.targetDate || !profile.onboarded) return;
  const today = localDateKey(new Date(), profile.timezone);
  const [{ days: oldDays, tasks: oldTasks }, planDays] = await Promise.all([
    loadScheduleRows(account, profile.examId),
    Promise.resolve(studyTasksForPlan(account, profile, scores)),
  ]);
  const lateTasks = preservePastUnfinished(oldDays, oldTasks, today, profile.examId);
  let merged = rescheduleMissedTasks([...lateTasks, ...planDays], today, profile.dailyMinutes);
  const completed = new Set(oldTasks.filter(task => task.status === "completed").flatMap(task => {
    const day = oldDays.find(item => item.id === task.roadmap_day_id);
    return day ? [taskIdentity(day.plan_date, String(task.task_type), task.topic_id, String(task.title))] : [];
  }));
  merged = merged.map(day => ({ ...day, tasks: day.tasks.map(task => completed.has(taskIdentity(day.date, task.type, task.topicId, task.title)) ? { ...task, status: "completed" as const } : task) }));

  const dayRows = merged.map(day => ({
    user_id: account.userId, exam_id: profile.examId, plan_date: day.date, title: day.title,
    is_revision: day.isRevision, is_mock_test: day.isMockTest,
  }));
  const { data: savedDays, error: dayError } = await account.db.from("roadmap_days").upsert(dayRows, { onConflict: "user_id,plan_date,exam_id" }).select("id,plan_date");
  if (dayError) databaseError("Could not save your roadmap dates.", dayError);
  const dayIds = new Map((savedDays ?? []).map((row: Record<string, unknown>) => [String(row.plan_date), String(row.id)]));

  const { error: deleteError } = await account.db.from("study_tasks").delete().eq("user_id", account.userId).eq("exam_id", profile.examId).in("status", ["pending", "rescheduled"]);
  if (deleteError) databaseError("Could not replace the unfinished roadmap tasks.", deleteError);

  const completedKeys = completed;
  const newTasks = merged.flatMap(day => day.tasks.flatMap((task, index) => {
    const identity = taskIdentity(day.date, task.type, task.topicId, task.title);
    if (completedKeys.has(identity)) return [];
    const roadmapDayId = dayIds.get(day.date);
    if (!roadmapDayId) return [];
    return [{
      user_id: account.userId,
      roadmap_day_id: roadmapDayId,
      topic_id: task.topicId ?? null,
      exam_id: profile.examId,
      title: task.title,
      task_type: task.type,
      estimated_minutes: task.estimatedMinutes,
      question_count: task.questionCount ?? null,
      materials: task.resourceIds,
      status: task.status,
      rescheduled_from: task.rescheduledFrom ?? null,
      sort_order: index,
    }];
  }));
  if (newTasks.length) {
    const { error } = await account.db.from("study_tasks").insert(newTasks);
    if (error) databaseError("Could not save study tasks.", error);
  }
}

async function saveTopicScores(account: RequestAccount, examId: string, scores: TopicScore[]) {
  const rows = scores.map(score => ({
    user_id: account.userId,
    exam_id: examId,
    topic_id: score.topicId,
    score: score.score,
    band: score.band,
    questions_attempted: score.questionsAttempted,
    correct_count: score.correctCount,
    average_time_seconds: score.averageTimeSeconds,
    updated_at: score.updatedAt,
  }));
  if (!rows.length) return;
  const { error } = await account.db.from("topic_scores").upsert(rows, { onConflict: "user_id,exam_id,topic_id" });
  if (error) databaseError("Could not save updated topic scores.", error);
}

export async function saveDiagnosticResult(account: RequestAccount, input: {
  examId: string; topicId: string; source: "diagnostic" | "practice";
  rows: Array<{ questionId: string; selectedIndex: number; secondsSpent: number; answerIndex: number }>;
  durationSeconds: number;
}) {
  const correct = input.rows.filter(answer => answer.selectedIndex === answer.answerIndex).length;
  const { data: attempt, error: attemptError } = await account.db.from("diagnostic_attempts").insert({
    user_id: account.userId,
    exam_id: input.examId,
    question_count: input.rows.length,
    correct_count: correct,
    duration_seconds: input.durationSeconds,
    source: input.source,
    completed_at: new Date().toISOString(),
  }).select("id").single();
  if (attemptError || !attempt) databaseError("Could not save this test result.", attemptError);
  const answerRows = input.rows.map(answer => ({
    attempt_id: attempt.id,
    user_id: account.userId,
    question_id: answer.questionId,
    selected_index: answer.selectedIndex,
    is_correct: answer.selectedIndex === answer.answerIndex,
    time_spent_seconds: answer.secondsSpent,
  }));
  const { error: answerError } = await account.db.from("diagnostic_answers").insert(answerRows);
  if (answerError) databaseError("Could not save the question answers.", answerError);
  const topic = topicsForExam(input.examId).find(item => item.id === input.topicId);
  if (!topic) throw new PersistenceError("This question topic is no longer available.");
  const results = scoreByTopic([topic], input.rows.map(answer => ({ topicId: topic.id, correct: answer.selectedIndex === answer.answerIndex, secondsSpent: answer.secondsSpent })), input.examId);
  await saveTopicScores(account, input.examId, results);
  const profileResult = await account.db.from("profiles").select("*").eq("id", account.userId).maybeSingle();
  if (profileResult.error) databaseError("Could not refresh the study plan.", profileResult.error);
  if (profileResult.data?.onboarded_at) {
    const subjectsResult = await account.db.from("profile_subjects").select("subject_id").eq("user_id", account.userId);
    if (subjectsResult.error) databaseError("Could not read selected subjects.", subjectsResult.error);
    const profile = toProfile(profileResult.data as Record<string, unknown>, (subjectsResult.data ?? []).map((row: Record<string, unknown>) => String(row.subject_id)));
    const allScoreResult = await account.db.from("topic_scores").select("*").eq("user_id", account.userId).eq("exam_id", input.examId);
    if (allScoreResult.error) databaseError("Could not refresh the study plan.", allScoreResult.error);
    const allScores = (allScoreResult.data ?? []).flatMap((row: Record<string, unknown>) => {
      const score = topicScoreFromRow(row, input.examId);
      return score ? [score] : [];
    });
    await persistRoadmap(account, profile, allScores);
  }
  return { attemptId: String(attempt.id), score: Math.round(correct / input.rows.length * 100), correctCount: correct, questionCount: input.rows.length, topicScores: results, accuracy: summarizeAccuracy(input.rows.map(answer => ({ topicId: input.topicId, correct: answer.selectedIndex === answer.answerIndex, secondsSpent: answer.secondsSpent }))) };
}

export async function saveMockAttempt(account: RequestAccount, values: {
  examId: string; subjectId?: string; name: string; source: "built_in" | "manual" | "external";
  questionCount: number; correctCount: number; durationSeconds: number;
}) {
  const accuracy = values.questionCount ? Math.round(values.correctCount / values.questionCount * 100) : 0;
  const { data, error } = await account.db.from("mock_attempts").insert({
    user_id: account.userId, exam_id: values.examId, subject_id: values.subjectId ?? null, name: values.name,
    source: values.source, question_count: values.questionCount, correct_count: values.correctCount,
    score: accuracy, accuracy, duration_seconds: values.durationSeconds,
    average_time_per_question: values.questionCount ? Math.round(values.durationSeconds / values.questionCount) : 0,
  }).select("*").single();
  if (error || !data) databaseError("Could not save this mock-test score.", error);
  return mockAttemptFromRow(data as Record<string, unknown>);
}

export async function saveTaskStatus(account: RequestAccount, taskId: string, status: "completed" | "pending") {
  const patch = { status, completed_at: status === "completed" ? new Date().toISOString() : null };
  const { data, error } = await account.db.from("study_tasks").update(patch).eq("id", taskId).eq("user_id", account.userId).select("id,status").maybeSingle();
  if (error) databaseError("Could not update this study task.", error);
  if (!data) throw new PersistenceError("That task was not found in your account.");
  return { id: String(data.id), status: String(data.status) as StudyTask["status"] };
}

export async function saveReminder(account: RequestAccount, preference: { enabled: boolean; localTime: string; timezone: string; weekdays: number[] }) {
  const weekdays = [...new Set(preference.weekdays.map(day => day === 0 ? 7 : day))].filter(day => day >= 1 && day <= 7);
  const { error } = await account.db.from("reminder_preferences").upsert({
    user_id: account.userId, enabled: preference.enabled, local_time: preference.localTime,
    timezone: preference.timezone, weekdays, updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
  if (error) databaseError("Could not save your reminder preferences.", error);
}

export async function getAccountState(account: RequestAccount): Promise<DemoState | null> {
  const profileResult = await account.db.from("profiles").select("*").eq("id", account.userId).maybeSingle();
  if (profileResult.error) databaseError("Could not load your student profile.", profileResult.error);
  if (!profileResult.data?.onboarded_at || !profileResult.data.exam_id) return null;
  const base = profileResult.data as Record<string, unknown>;
  const examId = String(base.exam_id);
  const [subjectsResult, scoreResult, reminderResult, mockResult, diagnosticResult] = await Promise.all([
    account.db.from("profile_subjects").select("subject_id").eq("user_id", account.userId),
    account.db.from("topic_scores").select("*").eq("user_id", account.userId).eq("exam_id", examId),
    account.db.from("reminder_preferences").select("*").eq("user_id", account.userId).maybeSingle(),
    account.db.from("mock_attempts").select("*").eq("user_id", account.userId).eq("exam_id", examId).order("taken_at", { ascending: false }).limit(30),
    account.db.from("diagnostic_attempts").select("*").eq("user_id", account.userId).eq("exam_id", examId).not("completed_at", "is", null).order("completed_at", { ascending: false }).limit(30),
  ]);
  if (subjectsResult.error) databaseError("Could not load selected subjects.", subjectsResult.error);
  if (scoreResult.error) databaseError("Could not load diagnostic results.", scoreResult.error);
  if (reminderResult.error) databaseError("Could not load reminders.", reminderResult.error);
  if (mockResult.error) databaseError("Could not load mock-test analytics.", mockResult.error);
  if (diagnosticResult.error) databaseError("Could not load diagnostic analytics.", diagnosticResult.error);
  const exam = examCatalog.find(item => item.id === examId);
  const subjectIds = (subjectsResult.data ?? []).map((row: Record<string, unknown>) => String(row.subject_id));
  const profile = toProfile(base, subjectIds.length ? subjectIds : exam?.subjects ?? []);
  const scores = (scoreResult.data ?? []).flatMap((row: Record<string, unknown>) => {
    const score = topicScoreFromRow(row, examId);
    return score ? [score] : [];
  });
  const today = localDateKey(new Date(), profile.timezone);
  let { days, tasks } = await loadScheduleRows(account, examId);
  if (!days.length || tasks.some(task => {
    const day = days.find(item => item.id === task.roadmap_day_id);
    return day && day.plan_date < today && task.status !== "completed" && task.status !== "skipped";
  })) {
    await persistRoadmap(account, profile, scores);
    ({ days, tasks } = await loadScheduleRows(account, examId));
  }
  const dayMap = new Map(days.map(day => [day.id, day]));
  const cutoff = addDays(new Date(`${today}T00:00:00`), -14).toISOString().slice(0, 10);
  const selected = new Set(profile.subjectIds);
  const studyTasks = tasks.flatMap(row => {
    const day = dayMap.get(row.roadmap_day_id);
    if (!day || day.plan_date < cutoff) return [];
    const topic = topicsForExam(examId).find(item => item.id === row.topic_id);
    if (topic && !selected.has(topic.subjectId)) return [];
    return [taskFromRows(row, day)];
  }).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const diagnosticAttempts: MockAttempt[] = (diagnosticResult.data ?? []).map((row: Record<string, unknown>) => mockAttemptFromRow({
    ...row, name: row.source === "diagnostic" ? "Topic diagnostic" : "Practice quiz", score: Number(row.question_count) ? Math.round(Number(row.correct_count) / Number(row.question_count) * 100) : 0,
    accuracy: Number(row.question_count) ? Math.round(Number(row.correct_count) / Number(row.question_count) * 100) : 0,
    average_time_per_question: Number(row.question_count) ? Math.round(Number(row.duration_seconds) / Number(row.question_count)) : 0,
    taken_at: row.completed_at,
  }, "built_in"));
  const attempts = [...(mockResult.data ?? []).map((row: Record<string, unknown>) => mockAttemptFromRow(row)), ...diagnosticAttempts].sort((a, b) => b.takenAt.localeCompare(a.takenAt)).slice(0, 30);
  const reminder = reminderResult.data as Record<string, unknown> | null;
  return {
    profile,
    topicScores: scores,
    tasks: studyTasks,
    attempts,
    completedTaskIds: studyTasks.filter(task => task.status === "completed").map(task => task.id),
    selectedExamId: examId,
    selectedSubjectId: profile.subjectIds?.[0] ?? "",
    reminderPreference: reminder ? { enabled: Boolean(reminder.enabled), localTime: String(reminder.local_time).slice(0, 5), weekdays: (reminder.weekdays as number[]).map(day => day % 7) } : { enabled: false, localTime: "18:00", weekdays: [1, 2, 3, 4, 5, 6] },
    updatedAt: new Date().toISOString(),
  };
}

export async function persistOnboarding(account: RequestAccount, profile: StudentProfile): Promise<DemoState | null> {
  await saveAccountProfile(account, profile);
  const scores = await selectTopicScores(account, profile.examId);
  await persistRoadmap(account, profile, scores);
  return getAccountState(account);
}

export async function scoreAndPersist(account: RequestAccount, examId: string, scores: TopicScore[]): Promise<void> {
  await saveTopicScores(account, examId, scores);
  const profileResult = await account.db.from("profiles").select("*").eq("id", account.userId).maybeSingle();
  if (profileResult.error) databaseError("Could not update the personalized roadmap.", profileResult.error);
  if (!profileResult.data?.onboarded_at) return;
  const subjects = await account.db.from("profile_subjects").select("subject_id").eq("user_id", account.userId);
  if (subjects.error) databaseError("Could not load subject preferences.", subjects.error);
  const profile = toProfile(profileResult.data as Record<string, unknown>, (subjects.data ?? []).map((row: Record<string, unknown>) => String(row.subject_id)));
  await persistRoadmap(account, profile, scores);
}
