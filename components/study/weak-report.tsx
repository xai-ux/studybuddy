import type { Topic } from "@/lib/study/reminders";
import { weakTopics } from "@/lib/study/weak";

export function WeakReport({ topics }: { topics: Topic[] }) {
  const weak = weakTopics(topics);
  return (
    <section className="rounded-2xl border border-[#dce8e5] bg-white p-5">
      <h2 className="font-bold">Weak topics</h2>
      {weak.length === 0 && <p className="mt-2 text-sm">No scores below 60% yet.</p>}
      <ol className="mt-2 list-decimal pl-5">
        {weak.map((t) => (<li key={t.name}>{t.name}: {t.score}%</li>))}
      </ol>
    </section>
  );
}
