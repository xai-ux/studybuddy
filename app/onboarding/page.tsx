"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronLeft } from "lucide-react";
import { useStudyPilot } from "@/components/providers";
import { examCatalog, subjectsForExam, topicsForExam } from "@/lib/catalog";
import { rebuildDemoPlan } from "@/lib/demo-state";
import type { StudyTopic } from "@/lib/types";

const cbseExamIds = new Set(["cbse-class-10", "cbse-class-12"]);

function statusLabel(topic: StudyTopic): string | undefined {
  switch (topic.syllabusStatus) {
    case "formative-only": return "Formative-only";
    case "project-map-only": return "Project / map work";
    case "board-and-project": return "Board + project";
    default: return undefined;
  }
}

export default function OnboardingPage() {
  const { state, ready, applyState, mode } = useStudyPilot();
  const router = useRouter();
  const [examId, setExamId] = useState("jee-main");
  const [date, setDate] = useState("");
  const [minutes, setMinutes] = useState("120");
  const [balance, setBalance] = useState(true);
  const [confidence, setConfidence] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!state) return;
    setExamId(state.profile.examId || "jee-main");
    setDate(state.profile.targetDate || "");
    setMinutes(String(state.profile.dailyMinutes || 120));
    setBalance(state.profile.balanceByStrength ?? true);
    setConfidence(state.profile.subjectConfidence ?? {});
  }, [state]);

  const subjects = useMemo(() => subjectsForExam(examId), [examId]);
  const topics = useMemo(() => topicsForExam(examId), [examId]);
  const isCbse = cbseExamIds.has(examId);
  const syllabusTitle = examId === "cbse-class-10" ? "Complete Class 10 syllabus" : "Complete Class 12 PCM syllabus";

  if (!ready || !state) return <main className="grid min-h-screen place-items-center">Loading your study setup…</main>;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!state) return;
    const profile = {
      ...state.profile,
      examId,
      targetDate: date,
      dailyMinutes: Number(minutes),
      subjectIds: subjectsForExam(examId).map(subject => subject.id),
      balanceByStrength: balance,
      subjectConfidence: confidence,
      onboarded: true,
    };
    const selectedSubjectId = isCbse ? "" : subjects[0]?.id ?? "";
    applyState(rebuildDemoPlan({ ...state, profile, selectedExamId: examId, selectedSubjectId }));
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#f3f7f6] px-5 py-8 text-[#17373c]">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 no-underline"><ChevronLeft size={16}/> Back to StudyPilot</Link>
        <div className="mt-8 rounded-3xl border border-[#e1ebe8] bg-white p-6 shadow-sm sm:p-9">
          <p className="text-xs font-bold uppercase tracking-widest text-[#168b80]">Study setup · Demo</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Make a plan that fits your week.</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Choose a goal, deadline and realistic daily study time. Your demo settings are saved on this device.</p>

          <form onSubmit={submit} className="mt-7 space-y-6">
            <label className="block text-sm font-bold">Your exam or learning path
              <select value={examId} onChange={event => setExamId(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium">
                {examCatalog.map(exam => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
              </select>
            </label>

            {isCbse && (
              <section className="rounded-2xl border border-[#d8ebe5] bg-[#f5fbf9] p-4 sm:p-5" aria-label="Selected CBSE syllabus">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168b80]">CBSE academic year 2026–27</p>
                    <h2 className="mt-1 text-lg font-extrabold">{syllabusTitle}</h2>
                    <p className="mt-1 text-xs leading-5 text-slate-600">All {topics.length} listed chapters across {subjects.length} supported core subjects are added to your plan automatically. Formative-only or project/map units are clearly marked.</p>
                  </div>
                  <a href="https://cbseacademic.nic.in/curriculum_2027.html" target="_blank" rel="noreferrer" className="text-xs font-bold text-[#168b80]">CBSE source ↗</a>
                </div>
                <details className="mt-4 rounded-xl border border-[#dce9e5] bg-white px-4 py-3">
                  <summary className="cursor-pointer text-sm font-bold">Review all subjects and chapters</summary>
                  <div className="mt-3 space-y-4">
                    {subjects.map(subject => {
                      const subjectTopics = topics.filter(topic => topic.subjectId === subject.id);
                      return (
                        <section key={subject.id}>
                          <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">{subject.name} · {subjectTopics.length} chapters</h3>
                          <ol className="mt-2 grid gap-1.5 sm:grid-cols-2">
                            {subjectTopics.map((topic, index) => (
                              <li key={topic.id} className="flex items-start gap-2 text-xs leading-5 text-slate-700">
                                <span className="min-w-5 font-semibold text-slate-400">{index + 1}.</span>
                                <span>{topic.name}{statusLabel(topic) && <span className="ml-1 font-semibold text-amber-700">· {statusLabel(topic)}</span>}</span>
                              </li>
                            ))}
                          </ol>
                        </section>
                      );
                    })}
                  </div>
                </details>
              </section>
            )}

            <label className="block text-sm font-bold">Target date
              <input required type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={event => setDate(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-sm"/>
            </label>
            <label className="block text-sm font-bold">Daily study time
              <select value={minutes} onChange={event => setMinutes(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm">
                {[30, 45, 60, 90, 120, 180, 240, 360, 480].map(value => <option key={value} value={value}>{value < 60 ? `${value} minutes` : `${value / 60} hour${value > 60 ? "s" : ""}`}</option>)}
              </select>
            </label>
            <section className="rounded-2xl border border-[#e1ebe8] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4"><div><h2 className="text-sm font-extrabold">Balance by strengths</h2><p className="mt-1 text-xs leading-5 text-slate-500">Give weaker subjects more time while keeping every subject in rotation.</p></div><input type="checkbox" checked={balance} onChange={event => setBalance(event.target.checked)} className="mt-1 h-5 w-5 accent-[#15998e]" /></div>
              {balance && <div className="mt-4 grid gap-3 sm:grid-cols-2">{subjects.map(subject => <label key={subject.id} className="rounded-xl bg-[#f7faf9] p-3 text-xs font-bold">{subject.name}<span className="mt-2 flex items-center gap-2"><span className="text-slate-400">1</span><input type="range" min="1" max="5" value={confidence[subject.id] ?? 3} onChange={event => setConfidence(previous => ({ ...previous, [subject.id]: Number(event.target.value) }))} className="w-full accent-[#15998e]"/><span className="text-slate-400">5</span><strong className="w-5 text-right text-[#168b80]">{confidence[subject.id] ?? 3}</strong></span></label>)}</div>}
            </section>
            <div className="rounded-xl bg-[#f1f8f6] p-4 text-xs leading-5 text-slate-600"><Check size={15} className="mr-1 inline text-[#168b80]"/>{isCbse ? "Every listed chapter is included in the roadmap; choose one subject at a time in the study library if you prefer." : "Subjects start with the recommended set for your selected pathway. Your plan includes learning, revision and mock practice."}</div>
            <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#143a3e] px-4 text-sm font-bold text-white">Build my free plan <ArrowRight size={16}/></button>
          </form>
          <p className="mt-4 text-center text-[11px] text-slate-400">{mode === "demo" ? "Demo data stays in this browser; no account is created." : "Your account plan is available in this session."}</p>
        </div>
      </div>
    </main>
  );
}
