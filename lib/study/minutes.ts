import { addDays } from "./dates";

export type Minutes = Record<string, number>;

export const logMinutes = (log: Minutes, day: string, count: number): Minutes => ({ ...log, [day]: (log[day] ?? 0) + count });

export const lastSevenDays = (log: Minutes, today: string) =>
  Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, minutes: log[day] ?? 0 };
  });
