import { lastSevenDays, type Minutes } from "@/lib/study/minutes";

export function WeekChart({ log, today }: { log: Minutes; today: string }) {
  const days = lastSevenDays(log, today);
  const top = Math.max(25, ...days.map((d) => d.minutes));
  return (
    <section className="rounded-2xl border border-[#dce8e5] bg-white p-5 md:col-span-2">
      <h2 className="font-bold">Focus this week</h2>
      <div className="mt-3 flex h-32 items-end gap-2">
        {days.map((d) => (
          <div key={d.day} className="flex h-full flex-1 flex-col justify-end text-center text-xs">
            <span>{d.minutes}m</span>
            <div className="rounded-t bg-[#21b6a8]" style={{ height: `${(d.minutes / top) * 70}%` }} />
            <span>{d.day.slice(8)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
