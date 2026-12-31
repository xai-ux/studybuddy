import { expect, it } from "vitest";
import { secondsLeft } from "./timer";

it("never goes below zero", () => {
  expect(secondsLeft(5000, 0)).toBe(5);
  expect(secondsLeft(0, 5000)).toBe(0);
});
