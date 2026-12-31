import { describe, expect, it } from "vitest";
import { demoTopics, topicsForExam } from "./catalog";
import { createDemoState } from "./demo-state";
import { buildRoadmap, rescheduleMissedTasks, roadmapProgress } from "./roadmap";
import { rankWeakTopics, scoreByTopic, strengthBand, summarizeAccuracy } from "./scoring";

describe("StudyPilot assessment and planning logic", () => {
  it("uses the exact requested Weak, Average and Strong thresholds", () => {
    expect(strengthBand(39)).toBe("Weak");
    expect(strengthBand(40)).toBe("Average");
    expect(strengthBand(70)).toBe("Average");
    expect(strengthBand(71)).toBe("Strong");
    expect(strengthBand(100)).toBe("Strong");
  });

  it("scores per-topic correctness and average time without trusting client scores", () => {
    const topic = demoTopics.find(item => item.examId === "jee-main")!;
    const result = scoreByTopic([topic], [
      { topicId: topic.id, correct: true, secondsSpent: 30 },
      { topicId: topic.id, correct: false, secondsSpent: 50 },
      { topicId: topic.id, correct: false, secondsSpent: 40 },
      { topicId: topic.id, correct: false, secondsSpent: 60 },
      { topicId: topic.id, correct: false, secondsSpent: 20 },
    ], "jee-main", new Date("2026-11-15T12:00:00Z"));
    expect(result[0]).toMatchObject({ score: 20, band: "Weak", questionsAttempted: 5, correctCount: 1, averageTimeSeconds: 40 });
    expect(scoreByTopic([topic], [], "jee-main")[0].band).toBe("Weak");
  });

  it("summarizes accuracy/time and ranks the five weakest diagnosed topics", () => {
    const summary = summarizeAccuracy([
      { topicId: "a", correct: true, secondsSpent: 20 },
      { topicId: "a", correct: false, secondsSpent: 40 },
    ]);
    expect(summary).toMatchObject({ questions: 2, correct: 1, accuracy: 50, averageSeconds: 30 });
    const demo = createDemoState(new Date("2026-11-15T08:00:00Z"));
    expect(rankWeakTopics(demo.topicScores, 5)).toHaveLength(5);
    expect(rankWeakTopics(demo.topicScores, 5)[0].score).toBeLessThanOrEqual(rankWeakTopics(demo.topicScores, 5)[4].score);
  });

  it("schedules every date through the target, prioritizes weak topics and adds revision/mock days", () => {
    const demo = createDemoState(new Date("2026-11-15T08:00:00Z"));
    const topics = demoTopics.filter(topic => topic.examId === "jee-main");
    const plan = buildRoadmap({
      examId: "jee-main",
      targetDate: "2026-12-01",
      startDate: "2026-11-15",
      dailyMinutes: 90,
      topics,
      scores: demo.topicScores,
    });
    expect(plan).toHaveLength(17);
    expect(plan.some(day => day.isRevision)).toBe(true);
    expect(plan.some(day => day.isMockTest)).toBe(true);
    expect(plan.every(day => day.tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0) <= 90)).toBe(true);
    expect(plan[0].tasks.map(task => task.title).join(" ")).toContain("15 questions");
  });

  it("covers every CBSE chapter in a compressed plan before the target date", () => {
    const topics = topicsForExam("cbse-class-10");
    const plan = buildRoadmap({
      examId: "cbse-class-10",
      targetDate: "2026-11-17",
      startDate: "2026-11-15",
      dailyMinutes: 90,
      topics,
      scores: [],
    });
    const assignedTopicIds = new Set(plan.flatMap(day => day.tasks.map(task => task.topicId).filter((id): id is string => Boolean(id))));
    expect(plan).toHaveLength(3);
    expect(assignedTopicIds).toEqual(new Set(topics.map(topic => topic.id)));
    expect(plan.every(day => day.date <= "2026-11-17")).toBe(true);
    expect(plan.every(day => day.tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0) <= 90)).toBe(true);
  });

  it("bundles chapters into subject sprints when a short deadline cannot fit one task per chapter", () => {
    const topics = topicsForExam("cbse-class-10");
    const plan = buildRoadmap({
      examId: "cbse-class-10",
      targetDate: "2026-11-15",
      startDate: "2026-11-15",
      dailyMinutes: 60,
      topics,
      scores: [],
    });
    const taskTitles = plan[0].tasks.map(task => task.title).join(" ");
    expect(plan).toHaveLength(1);
    expect(plan[0].tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0)).toBeLessThanOrEqual(60);
    expect(taskTitles).toContain("Syllabus sprint");
    for (const topic of topics) expect(taskTitles).toContain(topic.name);
  });

  it("balances subjects by confidence, keeps 20-minute blocks, and rotates short days", () => {
    const topics = topicsForExam("jee-main");
    const plan = buildRoadmap({
      examId: "jee-main", targetDate: "2026-11-18", startDate: "2026-11-15", dailyMinutes: 60,
      topics, scores: [], balanceByStrength: true,
      subjectConfidence: { physics: 1, chemistry: 3, mathematics: 5 },
    });
    expect(plan.every(day => day.tasks.every(task => task.estimatedMinutes >= 20))).toBe(true);
    expect(plan[0].tasks).toHaveLength(3);
    expect(plan[0].tasks.map(task => task.subjectName)).not.toEqual(plan[1].tasks.map(task => task.subjectName));
  });

  it("moves missed unfinished tasks forward, leaves completed work alone and reports progress", () => {
    const plan = buildRoadmap({
      examId: "jee-main",
      targetDate: "2026-11-17",
      startDate: "2026-11-15",
      dailyMinutes: 120,
      topics: demoTopics.filter(topic => topic.examId === "jee-main"),
      scores: [],
    });
    const sourceTask = plan[0].tasks[0];
    const doneTask = { ...plan[0].tasks[1], status: "completed" as const };
    plan[0].tasks[0] = sourceTask;
    plan[0].tasks[1] = doneTask;
    const moved = rescheduleMissedTasks(plan, "2026-11-16", 120);
    expect(moved[0].tasks.some(task => task.id === sourceTask.id)).toBe(false);
    expect(moved.length).toBeGreaterThan(plan.length);
    expect(moved.flatMap(day => day.tasks).some(task => task.rescheduledFrom === "2026-11-15" && task.status === "rescheduled")).toBe(true);
    expect(moved[0].tasks.some(task => task.id === doneTask.id && task.status === "completed")).toBe(true);
    expect(roadmapProgress(moved)).toBeGreaterThanOrEqual(0);
  });
});
