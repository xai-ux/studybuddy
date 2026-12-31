import { dueTopics, type Topic } from "@/lib/study/reminders";

export function RemindersCard({ topics, today, onReview, onRemove }: { topics: Topic[]; today: string; onReview: (name: string, ok: boolean) => void; onRemove: (name: string) => void }) {
  const due = dueTopics(topics, today);
  return (
    <section className="rounded-2xl border border-[#dce8e5] bg-white p-5">
      <h2 className="font-bold">Revise today</h2>
      {due.length === 0 && <p className="mt-2 text-sm">Nothing due.</p>}
      {due.map((t) => (
        <div key={t.name} className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-auto">{t.name}</span>
          <button className="rounded-xl border border-[#cfe0dc] px-3 py-1.5 text-sm font-semibold" onClick={() => onReview(t.name, true)}>Remembered</button>
          <button className="rounded-xl border border-[#cfe0dc] px-3 py-1.5 text-sm font-semibold" onClick={() => onReview(t.name, false)}>Forgot</button>
          <button className="text-sm underline" onClick={() => onRemove(t.name)}>Remove</button>
        </div>
      ))}
    </section>
  );
}
