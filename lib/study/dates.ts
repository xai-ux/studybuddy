const pad = (n: number) => String(n).padStart(2, "0");
export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function addDays(day: string, count: number) {
  const [y, m, d] = day.split("-").map(Number);
  return toDay(new Date(y, m - 1, d + count));
}
