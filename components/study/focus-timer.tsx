"use client";
import { useEffect, useState } from "react";
import { secondsLeft } from "@/lib/study/timer";
import { useStored } from "@/lib/study/use-stored";

export function FocusTimer({ onDone }: { onDone: () => void }) {
  const [endsAt, setEndsAt] = useStored<number | null>("studypilot:endsAt", null);
  const [left, setLeft] = useState(25 * 60);
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => {
      const seconds = secondsLeft(endsAt, Date.now());
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(id);
        setEndsAt(null);
        setLeft(25 * 60);
        onDone();
      }
    }, 500);
    return () => clearInterval(id);
  }, [endsAt, onDone, setEndsAt]);
  return (
    <section className="rounded-2xl border border-[#dce8e5] bg-white p-5">
      <h2 className="font-bold">Focus timer</h2>
      <p className="my-2 text-3xl font-bold tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
      <button className="rounded-xl border border-[#cfe0dc] px-3 py-1.5 text-sm font-semibold" onClick={() => setEndsAt(endsAt === null ? Date.now() + left * 1000 : null)}>
        {endsAt === null ? "Start" : "Pause"}
      </button>
      <button className="ml-2 rounded-xl border px-3 py-1.5 text-sm" onClick={() => { setEndsAt(null); setLeft(25 * 60); }}>Reset</button>
    </section>
  );
}
