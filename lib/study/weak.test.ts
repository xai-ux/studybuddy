import { describe, expect, it } from "vitest";
import { weakTopics } from "./weak";

it("puts the lowest score first", () => {
  const base = { due: "2027-01-01", gap: 1 };
  const result = weakTopics([{ ...base, name: "a", score: 50 }, { ...base, name: "b", score: 20 }, { ...base, name: "c", score: 90 }]);
  expect(result.map((t) => t.name)).toEqual(["b", "a"]);
});
