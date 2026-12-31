import { currentStreak, longestStreak } from "@/lib/study/streaks";

export function StreakCard({ days, today }: { days: string[]; today: string }) {
  return (
    <section className="rounded-2xl border border-[#dce8e5] bg-white p-5">
      <h2 className="font-bold">Study streak</h2>
      <p className="mt-2 text-3xl font-bold">{currentStreak(days, today)} days</p>
      <p className="text-sm">Longest: {longestStreak(days)} days</p>
    </section>
  );
}
