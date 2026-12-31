"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Clock3, Map, RotateCcw, Settings2 } from "lucide-react";
import { useStudyPilot } from "@/components/providers";
import { rebuildDemoPlan } from "@/lib/demo-state";
import { subjectsForExam } from "@/lib/catalog";

const timeOptions = [30, 45, 60, 90, 120, 180, 240, 360, 480];
const todayKey = () => new Date().toISOString().slice(0, 10);

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`));
}

export default function RoadmapPage() {
  const { state, ready, applyState } = useStudyPilot();
  const [showSettings, setShowSettings] = useState(false);
  const [openDays, setOpenDays] = useState<Record<string, boolean>>({});
  const today = todayKey();
  const subjects = useMemo(() => state ? subjectsForExam(state.profile.examId) : [], [state]);
  const days = useMemo(() => {
    if (!state) return [];
    const dates = [...new Set(state.tasks.map(task => task.date))].filter(date => date >= today).sort().slice(0, 7);
    return dates.map(date => ({ date, tasks: state.tasks.filter(task => task.date === date) }));
  }, [state, today]);

  if (!ready || !state) return <main className="grid min-h-screen place-items-center">Preparing your roadmap…</main>;

  const updateSettings = (patch: Partial<typeof state.profile>) => {
    const next = { ...state, profile: { ...state.profile, ...patch } };
    applyState(rebuildDemoPlan(next));
  };
  const toggleTask = (id: string, done: boolean) => applyState({ ...state, tasks: state.tasks.map(task => task.id === id ? { ...task, status: done ? "completed" : "pending" } : task), completedTaskIds: done ? [...new Set([...state.completedTaskIds, id])] : state.completedTaskIds.filter(item => item !== id) });

  return <div className="min-h-screen bg-[#f3f7f6] text-[#17373c]">
    <main className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4"><div><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 no-underline"><ArrowLeft size={16}/> Back to today</Link><p className="mt-7 text-xs font-bold uppercase tracking-widest text-[#168b80]">StudyPilot roadmap</p><h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">The next seven days, made clear.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Every subject gets a fair share of your available time. Weaker subjects receive more minutes, while short days rotate through focused 20-minute blocks.</p></div><button onClick={() => setShowSettings(value => !value)} className="inline-flex items-center gap-2 rounded-xl border border-[#d7e5e2] bg-white px-4 py-3 text-sm font-bold text-[#17373c]"><Settings2 size={16}/> Plan settings</button></header>
      {showSettings && <section className="mt-6 rounded-2xl border border-[#dce9e5] bg-white p-5"><div className="grid gap-5 md:grid-cols-[220px_1fr]"><label className="text-sm font-bold">Daily time<select value={state.profile.dailyMinutes} onChange={event => updateSettings({ dailyMinutes: Number(event.target.value) })} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm">{timeOptions.map(value => <option key={value} value={value}>{value < 60 ? `${value} minutes` : `${value / 60} hour${value > 60 ? "s" : ""}`}</option>)}</select><span className="mt-2 block text-xs font-normal text-slate-500">New settings rebuild today onward. Earlier dates remain history.</span></label><div><label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" checked={state.profile.balanceByStrength ?? false} onChange={event => updateSettings({ balanceByStrength: event.target.checked })} className="h-4 w-4 accent-[#15998e]"/> Balance by strengths</label><div className="mt-3 grid gap-3 sm:grid-cols-2">{subjects.map(subject => <label key={subject.id} className="rounded-xl bg-[#f7faf9] p-3 text-xs font-bold">{subject.name}<span className="mt-2 flex items-center gap-2"><span className="text-slate-400">1</span><input type="range" min="1" max="5" value={state.profile.subjectConfidence?.[subject.id] ?? 3} onChange={event => updateSettings({ subjectConfidence: { ...state.profile.subjectConfidence, [subject.id]: Number(event.target.value) } })} className="w-full accent-[#15998e]"/><span className="text-slate-400">5</span><strong className="w-4 text-right text-[#168b80]">{state.profile.subjectConfidence?.[subject.id] ?? 3}</strong></span></label>)}</div></div></div></section>}
      <section className="mt-7 rounded-2xl border border-[#dce9e5] bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#168b80]">Daily split</p><h2 className="mt-1 font-display text-xl font-extrabold">{state.profile.balanceByStrength ? "Balanced by your confidence" : "Your original focused plan"}</h2></div><span className="inline-flex items-center gap-2 rounded-full bg-[#e5f6f2] px-3 py-2 text-xs font-bold text-[#147d74]"><Clock3 size={14}/>{state.profile.dailyMinutes} min / day</span></div><div className="mt-5 flex flex-wrap gap-3">{subjects.map(subject => { const minutes = state.tasks.filter(task => task.date === today && task.subjectName === subject.name).reduce((sum, task) => sum + task.estimatedMinutes, 0); return <div key={subject.id} className="min-w-[150px] flex-1 rounded-xl bg-[#f7faf9] p-4"><p className="text-xs font-bold text-slate-500">{subject.name}</p><p className="mt-2 font-display text-2xl font-extrabold">{minutes}<span className="ml-1 text-xs font-semibold text-slate-400">min</span></p><div className="mt-3 h-1.5 rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#21b6a8]" style={{ width: `${Math.min(100, minutes / Math.max(1, state.profile.dailyMinutes) * 100)}%` }}/></div></div>})}</div></section>
      <section className="mt-7 space-y-3">{days.map((day, index) => { const expanded = openDays[day.date] ?? index === 0; const total = day.tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0); const completed = day.tasks.filter(task => task.status === "completed").length; const split = [...new Set(day.tasks.map(task => task.subjectName).filter(Boolean))].join(" · "); return <article key={day.date} className="overflow-hidden rounded-2xl border border-[#dce9e5] bg-white"><button onClick={() => setOpenDays(previous => ({ ...previous, [day.date]: !expanded }))} className="flex w-full items-center justify-between gap-4 p-5 text-left"><span><span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#168b80]">{index === 0 ? "Today" : formatDate(day.date)}{day.tasks[0]?.type === "revision" && <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] text-amber-700">Review</span>}</span><strong className="mt-1 block font-display text-lg">{split || "Study session"}</strong><span className="mt-1 block text-xs text-slate-500">{completed}/{day.tasks.length} tasks complete · {total} minutes planned</span></span><ChevronDown size={19} className={`shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}/></button>{expanded && <div className="border-t border-[#edf2f0] p-4 sm:p-5"><div className="space-y-2">{day.tasks.map(task => <label key={task.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#e7efec] p-3"><input type="checkbox" checked={task.status === "completed"} onChange={event => toggleTask(task.id, event.target.checked)} className="h-4 w-4 accent-[#15998e]"/><span className="min-w-0 flex-1"><span className={`block text-sm font-bold ${task.status === "completed" ? "text-slate-400 line-through" : "text-[#1b3c40]"}`}>{task.title}</span><span className="mt-1 block text-xs text-slate-500">{task.subjectName ?? "All subjects"} · {task.estimatedMinutes} min · {task.type}</span></span>{task.status === "completed" && <Check size={16} className="text-[#168b80]"/>}</label>)}</div></div>}</article>})}</section>
      {!days.length && <div className="mt-7 rounded-2xl border border-dashed border-[#cbdad7] bg-white p-8 text-center text-sm text-slate-500">Finish onboarding to build your first roadmap.</div>}
      <p className="mt-7 text-center text-xs text-slate-400"><Map size={14} className="mr-1 inline"/>Change time or confidence above to rebuild the plan instantly.</p>
    </main>
  </div>;
}
