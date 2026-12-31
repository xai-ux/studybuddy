import { describe, expect, it } from "vitest";
import { dueTopics, review } from "./reminders";

describe("reminders", () => {
  const topic = { name: "Optics", due: "2026-12-31", gap: 1 };
  it("widens the gap", () => expect(review(topic, true, "2026-12-31").due).toBe("2027-01-03"));
  it("resets after forgetting", () => expect(review({ ...topic, gap: 14 }, false, "2026-12-31").gap).toBe(1));
  it("lists due topics", () => expect(dueTopics([topic], "2027-01-01")).toHaveLength(1));
});
