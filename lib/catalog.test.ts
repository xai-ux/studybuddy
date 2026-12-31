import { describe, expect, it } from "vitest";
import { subjectsForExam, topicsForExam } from "./catalog";

describe("complete CBSE syllabus catalog", () => {
  it("includes every supported Class 10 core subject and chapter set", () => {
    expect(subjectsForExam("cbse-class-10").map(subject => subject.id)).toEqual(["mathematics", "science", "social-science", "english"]);
    const topics = topicsForExam("cbse-class-10");
    const counts = Object.fromEntries(subjectsForExam("cbse-class-10").map(subject => [subject.id, topics.filter(topic => topic.subjectId === subject.id).length]));
    expect(counts).toEqual({ mathematics: 15, science: 16, "social-science": 22, english: 33 });
    expect(new Set(topics.map(topic => topic.id)).size).toBe(topics.length);
    expect(topics.find(topic => topic.name === "Our Environment")).toBeDefined();
    expect(topics.filter(topic => topic.syllabusStatus === "formative-only").length).toBeGreaterThan(0);
  });

  it("includes every Class 12 PCM theory chapter and retained formative-only Chemistry topics", () => {
    expect(subjectsForExam("cbse-class-12").map(subject => subject.id)).toEqual(["physics", "chemistry", "mathematics"]);
    const topics = topicsForExam("cbse-class-12");
    const counts = Object.fromEntries(subjectsForExam("cbse-class-12").map(subject => [subject.id, topics.filter(topic => topic.subjectId === subject.id).length]));
    expect(counts).toEqual({ physics: 14, chemistry: 14, mathematics: 13 });
    expect(new Set(topics.map(topic => topic.id)).size).toBe(topics.length);
    expect(topics.filter(topic => topic.syllabusStatus === "formative-only")).toHaveLength(4);
    expect(topics.find(topic => topic.id === "cbse-class-12-chemistry-solutions")?.name).toBe("Solutions");
    expect(topics.find(topic => topic.id === "cbse-class-12-physics-electric-charges-fields")?.name).toBe("Electric Charges and Fields");
  });
});
