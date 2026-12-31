import type { Minutes } from "./minutes";

export const minutesCsv = (log: Minutes) =>
  ["day,minutes", ...Object.keys(log).sort().map((day) => `${day},${log[day]}`)].join("\n");
