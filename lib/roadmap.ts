import { addDays } from "date-fns";
import type { RoadmapDay, StudyTask, StudyTopic, TopicScore } from "./types";

const DAY_MS = 86_400_000;

function parseDay(value: string | Date): Date {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function distributeMinutes(total: number): [number, number, number, number] {
  const shares: [number, number, number, number] = [0.35, 0.2, 0.3, 0.15];
  const result = shares.map(share => Math.floor(total * share)) as [number, number, number, number];
  result[0] += total - result.reduce((sum, value) => sum + value, 0);
  return result;
}

function asPriorityCycle(scores: TopicScore[], topics: StudyTopic[]): StudyTopic[] {
  const scoreMap = new Map(scores.map(score => [score.topicId, score.score]));
  const ordered = [...topics].sort((a, b) =>
    (scoreMap.get(a.id) ?? 55) - (scoreMap.get(b.id) ?? 55) || a.sortOrder - b.sortOrder,
  );
  return ordered.flatMap(topic => {
    const score = scoreMap.get(topic.id) ?? 55;
    const repetitions = Math.max(1, Math.min(8, Math.ceil((101 - score) / 14)));
    return Array.from({ length: repetitions }, () => topic);
  });
}

function createTask(
  dayId: string,
  date: string,
  examId: string,
  task: Omit<StudyTask, "id" | "dayId" | "date" | "examId" | "status" | "resourceIds">,
  index: number,
): StudyTask {
  return {
    ...task,
    id: `${dayId}-task-${index + 1}`,
    dayId,
    date,
    examId,
    status: "pending",
    resourceIds: [],
  };
}

export interface RoadmapInput {
  examId: string;
  targetDate: string | Date;
  dailyMinutes: number;
  topics: StudyTopic[];
  scores: TopicScore[];
  balanceByStrength?: boolean;
  subjectConfidence?: Record<string, number>;
  startDate?: string | Date;
}

function subjectOrder(topics: StudyTopic[], scores: TopicScore[], confidence: Record<string, number> = {}) {
  const scoreMap = new Map(scores.map(score => [score.topicId, score.score]));
  return [...new Set(topics.map(topic => topic.subjectId))].map(subjectId => {
    const subjectTopics = topics.filter(topic => topic.subjectId === subjectId);
    const average = subjectTopics.length
      ? subjectTopics.reduce((sum, topic) => sum + (scoreMap.get(topic.id) ?? 55), 0) / subjectTopics.length
      : 55;
    const rating = confidence[subjectId];
    return { subjectId, subjectName: subjectTopics[0]?.subjectName ?? subjectId, weight: rating ? 6 - Math.max(1, Math.min(5, rating)) : (101 - average) / 20 };
  });
}

function balancedMinutes(total: number, subjects: ReturnType<typeof subjectOrder>, dayIndex: number): Map<string, number> {
  const result = new Map<string, number>();
  if (!subjects.length) return result;
  const blockCount = Math.floor(total / 20);
  const selected = subjects.length <= blockCount
    ? subjects
    : Array.from({ length: Math.max(1, blockCount) }, (_, index) => subjects[(index + dayIndex) % subjects.length]);
  selected.forEach(subject => result.set(subject.subjectId, 20));
  let remaining = total - selected.length * 20;
  const weightTotal = selected.reduce((sum, subject) => sum + subject.weight, 0) || 1;
  selected.forEach((subject, index) => {
    const extra = index === selected.length - 1 ? remaining : Math.floor(remaining * subject.weight / weightTotal);
    result.set(subject.subjectId, (result.get(subject.subjectId) ?? 0) + extra);
    remaining -= extra;
  });
  return result;
}

/** Deterministic schedule: low-confidence topics recur more often; every week includes revision. */
export function buildRoadmap(input: RoadmapInput): RoadmapDay[] {
  const dailyMinutes = Math.max(15, Math.min(720, Math.round(input.dailyMinutes)));
  const start = parseDay(input.startDate ?? new Date());
  const end = parseDay(input.targetDate);
  const span = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / DAY_MS) + 1);
  const days = Math.min(span, 730);
  const scoreMap = new Map(input.scores.map(score => [score.topicId, score.score]));
  const cycle = asPriorityCycle(input.scores, input.topics);
  const balancedSubjects = input.balanceByStrength ? subjectOrder(input.topics, input.scores, input.subjectConfidence) : [];
  const compactCoverage = input.topics.length > days;
  const coverageByDay: StudyTopic[][] = Array.from({ length: days }, () => []);
  if (compactCoverage) {
    const orderedTopics = [...input.topics].sort((a, b) =>
      (scoreMap.get(a.id) ?? 55) - (scoreMap.get(b.id) ?? 55) || a.sortOrder - b.sortOrder,
    );
    orderedTopics.forEach((topic, topicIndex) => {
      const dayIndex = Math.min(days - 1, Math.floor(topicIndex * days / orderedTopics.length));
      coverageByDay[dayIndex].push(topic);
    });
  }

  return Array.from({ length: days }, (_, index) => {
    const dateValue = dayKey(addDays(start, index));
    const dayId = `${input.examId}-${dateValue}`;
    const isMockTest = index > 0 && ((index + 1) % 14 === 0 || (index === days - 1 && days >= 3));
    const isRevision = !isMockTest && (index + 1) % 7 === 0;
    const focus = cycle.length ? cycle[index % cycle.length] : undefined;
    const lowScore = focus ? scoreMap.get(focus.id) : undefined;
    const title = isMockTest ? "Checkpoint · mock test" : isRevision ? "Consolidate · weekly review" : "Focused learning";
    let tasks: StudyTask[];

    if (input.balanceByStrength && balancedSubjects.length && !compactCoverage) {
      const minutesBySubject = balancedMinutes(dailyMinutes, balancedSubjects, index);
      const topicBySubject = new Map<string, StudyTopic[]>();
      for (const topic of input.topics) {
        const queue = topicBySubject.get(topic.subjectId) ?? [];
        queue.push(topic);
        topicBySubject.set(topic.subjectId, queue);
      }
      let taskIndex = 0;
      tasks = [...minutesBySubject.entries()].map(([subjectId, minutes]) => {
        const queue = topicBySubject.get(subjectId) ?? [];
        const topic = queue[index % Math.max(1, queue.length)];
        const subject = balancedSubjects.find(item => item.subjectId === subjectId);
        return createTask(dayId, dateValue, input.examId, {
          title: `${subject?.subjectName ?? "Subject"} focus · ${topic?.name ?? "review and practice"}`,
          type: isMockTest ? "mock" : isRevision ? "revision" : "learn",
          estimatedMinutes: minutes,
          topicId: topic?.id,
          topicName: topic?.name ?? "Subject review",
          subjectName: subject?.subjectName,
          questionCount: isMockTest ? 10 : undefined,
        }, taskIndex++);
      });
    } else if (compactCoverage) {
      const coverageTopics = coverageByDay[index];
      const reservedMinutes = isMockTest
        ? Math.max(1, Math.floor(dailyMinutes * 0.2))
        : isRevision ? Math.max(1, Math.floor(dailyMinutes * 0.12)) : 0;
      const chapterBudget = Math.max(0, dailyMinutes - reservedMinutes);
      let taskIndex = 0;
      tasks = [];
      if (isMockTest && !input.balanceByStrength) {
        tasks.push(createTask(dayId, dateValue, input.examId, {
          title: "Take a timed mixed-topic mock test",
          type: "mock",
          estimatedMinutes: reservedMinutes,
          questionCount: 20,
          topicName: "Mixed topics",
          subjectName: "All selected subjects",
        }, taskIndex++));
      } else if (isRevision && !input.balanceByStrength) {
        tasks.push(createTask(dayId, dateValue, input.examId, {
          title: "Consolidate · weekly review",
          type: "revision",
          estimatedMinutes: reservedMinutes,
          topicName: "All covered chapters",
          subjectName: "Selected syllabus",
        }, taskIndex++));
      }
      if (input.balanceByStrength) {
        const grouped = new Map<string, StudyTopic[]>();
        for (const chapter of coverageTopics) grouped.set(chapter.subjectId, [...(grouped.get(chapter.subjectId) ?? []), chapter]);
        const groups = [...grouped.values()];
        const maxBlocks = Math.max(1, Math.floor(dailyMinutes / 20));
        const selectedGroups = groups.length <= maxBlocks ? groups : [groups.flat()];
        const minutes = selectedGroups.length === 1 ? dailyMinutes : 20;
        selectedGroups.forEach((group, groupIndex) => {
          tasks.push(createTask(dayId, dateValue, input.examId, {
            title: `Syllabus sprint · ${group.length > 1 ? group[0]?.subjectName : group[0]?.subjectName}: ${group.map(chapter => chapter.name).join(" · ")}`,
            type: isMockTest ? "mock" : isRevision ? "revision" : "learn",
            estimatedMinutes: groupIndex === selectedGroups.length - 1 ? dailyMinutes - minutes * (selectedGroups.length - 1) : minutes,
            topicId: group[0]?.id,
            topicName: `${group.length} chapters in this sprint`,
            subjectName: group[0]?.subjectName,
          }, taskIndex++));
        });
      } else if (coverageTopics.length > chapterBudget) {
        const subjectGroups = new Map<string, StudyTopic[]>();
        for (const chapter of coverageTopics) {
          const group = subjectGroups.get(chapter.subjectId) ?? [];
          group.push(chapter);
          subjectGroups.set(chapter.subjectId, group);
        }
        const groups = [...subjectGroups.values()];
        let remainingMinutes = chapterBudget;
        let remainingChapters = coverageTopics.length;
        groups.forEach((group, groupIndex) => {
          const minutes = groupIndex === groups.length - 1
            ? remainingMinutes
            : Math.max(1, Math.floor(remainingMinutes * group.length / remainingChapters));
          remainingMinutes -= minutes;
          remainingChapters -= group.length;
          tasks.push(createTask(dayId, dateValue, input.examId, {
            title: `Syllabus sprint · ${group[0]?.subjectName}: ${group.map(chapter => chapter.name).join(" · ")}`,
            type: "learn",
            estimatedMinutes: minutes,
            topicName: `${group.length} chapters in this sprint`,
            subjectName: group[0]?.subjectName,
          }, taskIndex++));
        });
      } else {
        const minutesPerTopic = Math.floor(chapterBudget / Math.max(coverageTopics.length, 1));
        for (const chapter of coverageTopics) {
          const score = scoreMap.get(chapter.id);
          const emphasis = score !== undefined && score < 40 ? "Start here · " : "";
          if (minutesPerTopic < 20) {
            tasks.push(createTask(dayId, dateValue, input.examId, {
              title: `${emphasis}Study ${chapter.name}`,
              type: "learn",
              estimatedMinutes: minutesPerTopic,
              topicId: chapter.id,
              topicName: chapter.name,
              subjectName: chapter.subjectName,
            }, taskIndex++));
          } else {
            const [learn, video, practice, quiz] = distributeMinutes(minutesPerTopic);
            const sessions = [
              { title: `${emphasis}Learn ${chapter.name}`, type: "learn" as const, estimatedMinutes: learn },
              { title: `Watch a focused video on ${chapter.name}`, type: "video" as const, estimatedMinutes: video },
              { title: `Practice questions on ${chapter.name}`, type: "practice" as const, estimatedMinutes: practice, questionCount: 10 },
              { title: `Recall check · ${chapter.name}`, type: "quiz" as const, estimatedMinutes: quiz, questionCount: 5 },
            ];
            for (const session of sessions) {
              if (!session.estimatedMinutes) continue;
              tasks.push(createTask(dayId, dateValue, input.examId, {
                ...session,
                topicId: chapter.id,
                topicName: chapter.name,
                subjectName: chapter.subjectName,
              }, taskIndex++));
            }
          }
        }
      }
    } else if (isMockTest) {
      tasks = [createTask(dayId, dateValue, input.examId, {
        title: "Take a timed mixed-topic mock test",
        type: "mock",
        estimatedMinutes: dailyMinutes,
        questionCount: 20,
        topicName: "Mixed topics",
        subjectName: "All selected subjects",
      }, 0)];
    } else if (isRevision) {
      tasks = [createTask(dayId, dateValue, input.examId, {
        title: `Revisit ${focus?.name ?? "your recent topics"} and write a short recall summary`,
        type: "revision",
        estimatedMinutes: dailyMinutes,
        topicId: focus?.id,
        topicName: focus?.name ?? "Recent topics",
        subjectName: focus?.subjectName,
      }, 0)];
    } else if (focus) {
      const [learn, video, practice, quiz] = distributeMinutes(dailyMinutes);
      const emphasis = lowScore !== undefined && lowScore < 40 ? "Start here · " : "";
      tasks = [
        createTask(dayId, dateValue, input.examId, {
          title: `${emphasis}Learn ${focus.name}`,
          type: "learn",
          estimatedMinutes: learn,
          topicId: focus.id,
          topicName: focus.name,
          subjectName: focus.subjectName,
        }, 0),
        createTask(dayId, dateValue, input.examId, {
          title: `Watch 2 focused videos on ${focus.name}`,
          type: "video",
          estimatedMinutes: video,
          topicId: focus.id,
          topicName: focus.name,
          subjectName: focus.subjectName,
        }, 1),
        createTask(dayId, dateValue, input.examId, {
          title: `Practice 15 questions on ${focus.name}`,
          type: "practice",
          estimatedMinutes: practice,
          questionCount: 15,
          topicId: focus.id,
          topicName: focus.name,
          subjectName: focus.subjectName,
        }, 2),
        createTask(dayId, dateValue, input.examId, {
          title: `Take a 5-question topic quiz · ${focus.name}`,
          type: "quiz",
          estimatedMinutes: quiz,
          questionCount: 5,
          topicId: focus.id,
          topicName: focus.name,
          subjectName: focus.subjectName,
        }, 3),
      ];
    } else {
      tasks = [createTask(dayId, dateValue, input.examId, {
        title: "Set your first topics and take a short baseline quiz",
        type: "quiz",
        estimatedMinutes: dailyMinutes,
        questionCount: 5,
      }, 0)];
    }

    return { id: dayId, date: dateValue, title, tasks, isRevision, isMockTest };
  });
}

/** Move unfinished past tasks forward; append catch-up days when the target plan is full. */
export function rescheduleMissedTasks(
  days: RoadmapDay[],
  today: string | Date,
  dailyMinutes: number,
): RoadmapDay[] {
  const currentDay = parseDay(today);
  const currentKey = dayKey(currentDay);
  const next = days
    .map(day => ({ ...day, tasks: day.tasks.map(task => ({ ...task })) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const capacity = Math.max(15, Math.round(dailyMinutes));
  const missed = next.flatMap(day => day.tasks
    .filter(task => parseDay(task.date) < currentDay && task.status !== "completed" && task.status !== "skipped")
    .map(task => ({ sourceDate: day.date, task })));

  for (const { sourceDate, task } of missed) {
    const source = next.find(item => item.date === sourceDate);
    if (source) source.tasks = source.tasks.filter(item => item.id !== task.id);

    let destination = next.find(day => {
      if (day.date < currentKey) return false;
      const used = day.tasks.filter(item => item.status !== "skipped").reduce((sum, item) => sum + item.estimatedMinutes, 0);
      return used + task.estimatedMinutes <= capacity;
    });

    if (!destination) {
      let nextDate = currentDay;
      const last = next.at(-1);
      if (last && last.date >= currentKey) nextDate = addDays(parseDay(last.date), 1);
      else if (last) nextDate = addDays(parseDay(last.date), 1);
      destination = {
        id: `catch-up-${dayKey(nextDate)}`,
        date: dayKey(nextDate),
        title: "Catch-up · moved study tasks",
        tasks: [],
        isRevision: false,
        isMockTest: false,
      };
      next.push(destination);
    }

    destination.tasks.push({
      ...task,
      dayId: destination.id,
      date: destination.date,
      status: "rescheduled",
      rescheduledFrom: sourceDate,
    });
  }
  return next;
}

export function roadmapProgress(days: RoadmapDay[]): number {
  const tasks = days.flatMap(day => day.tasks);
  if (!tasks.length) return 0;
  return Math.round((tasks.filter(task => task.status === "completed").length / tasks.length) * 100);
}
