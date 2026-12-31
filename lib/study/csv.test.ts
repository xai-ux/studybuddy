import { expect, it } from "vitest";
import { minutesCsv } from "./csv";

it("sorts days", () => {
  expect(minutesCsv({ "2027-01-02": 25, "2027-01-01": 50 })).toBe("day,minutes\n2027-01-01,50\n2027-01-02,25");
});
