"use client";
import { useState } from "react";

export function AddTopic({ onAdd }: { onAdd: (name: string, score?: number) => void }) {
  const [name, setName] = useState("");
  const [score, setScore] = useState("");
  return (
    <form className="rounded-2xl border border-[#dce8e5] bg-white p-5 flex flex-wrap gap-2" onSubmit={(e) => {
      e.preventDefault();
      if (!name.trim()) return;
      onAdd(name.trim(), score === "" ? undefined : Number(score));
      setName("");
      setScore("");
    }}>
      <input aria-label="Topic" placeholder="Topic" className="rounded-xl border border-[#cfe0dc] px-3 py-1.5 text-sm font-semibold" value={name} onChange={(e) => setName(e.target.value)} />
      <input aria-label="Score in percent" placeholder="Score %" type="number" min="0" max="100" className="rounded-xl border border-[#cfe0dc] px-3 py-1.5 text-sm font-semibold" value={score} onChange={(e) => setScore(e.target.value)} />
      <button className="rounded-xl border border-[#cfe0dc] px-3 py-1.5 text-sm font-semibold">Save topic</button>
    </form>
  );
}
