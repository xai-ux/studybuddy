import { addDays } from "./dates";

export type Minutes = Record<string, number>;

export const logMinutes = (log: Minutes, day: string, count: number): Minutes => ({ ...log, [day]: (log[day] ?? 0) + count });
