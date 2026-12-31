import { describe, expect, it } from "vitest";
import { currentStreak, longestStreak } from "./streaks";

describe("streaks", () => {
  const days = ["2026-12-30", "2026-12-31", "2027-01-01"];
  it("counts across a new year", () => expect(currentStreak(days, "2027-01-01")).toBe(3));
  it("keeps yesterday's streak alive", () => expect(currentStreak(days, "2027-01-02")).toBe(3));
  it("finds the longest run", () => expect(longestStreak([...days, "2027-02-01"])).toBe(3));
});
