import { addDays } from "./dates";

export function currentStreak(days: string[], today: string) {
  const done = new Set(days);
  let day = done.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (done.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

export function longestStreak(days: string[]) {
  const done = new Set(days);
  let best = 0;
  for (const day of done) {
    if (done.has(addDays(day, -1))) continue;
    let count = 1;
    while (done.has(addDays(day, count))) count++;
    best = Math.max(best, count);
  }
  return best;
}
