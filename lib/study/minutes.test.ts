import { expect, it } from "vitest";
import { lastSevenDays, logMinutes } from "./minutes";

it("adds up minutes for a day", () => {
  const log = logMinutes(logMinutes({}, "2026-12-31", 25), "2026-12-31", 25);
  expect(lastSevenDays(log, "2027-01-01")[5]).toEqual({ day: "2026-12-31", minutes: 50 });
});
