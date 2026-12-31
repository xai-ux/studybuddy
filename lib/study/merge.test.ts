import { expect, it } from "vitest";
import { mergeScores } from "./merge";

it("prefers the app score", () => {
  const topics = [{ name: "Optics", due: "2027-01-01", gap: 3, score: 90 }];
  expect(mergeScores(topics, [{ topicName: "Optics", score: 40 }], "2027-01-01")[0]).toMatchObject({ score: 40, gap: 3 });
});
