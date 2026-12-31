"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AddTopic } from "@/components/study/add-topic";
import { FocusTimer } from "@/components/study/focus-timer";
import { RemindersCard } from "@/components/study/reminders-card";
import { StreakCard } from "@/components/study/streak-card";
import { WeakReport } from "@/components/study/weak-report";
import { useStudyPilot } from "@/components/providers";
import { weakTopics } from "@/lib/study/weak";
import { mergeScores, scheduleWeak } from "@/lib/study/merge";
import { logMinutes, type Minutes } from "@/lib/study/minutes";
import { WeekChart } from "@/components/study/week-chart";
import { goalPercent } from "@/lib/study/goal";
import { minutesCsv } from "@/lib/study/csv";
import { toDay } from "@/lib/study/dates";
import { removeTopic, review, type Topic } from "@/lib/study/reminders";
import { useStored } from "@/lib/study/use-stored";

export default function StudyPage() {
  const [topics, setTopics] = useStored<Topic[]>("studypilot:topics", []);
  const [days, setDays] = useStored<string[]>("studypilot:days", []);
  const [minutes, setMinutes] = useStored<Minutes>("studypilot:minutes", {});
  const [today, setToday] = useState("");
  useEffect(() => setToday(toDay(new Date())), []);
  const markToday = useCallback(() => {
    const day = toDay(new Date());
    setToday(day);
    setDays((list) => (list.includes(day) ? list : [...list, day]));
  }, [setDays]);
  const { state } = useStudyPilot();
  const finishFocus = useCallback(() => {
    markToday();
    setMinutes((log) => logMinutes(log, toDay(new Date()), 25));
  }, [markToday, setMinutes]);
  if (!today) return null;
  const scored = mergeScores(topics, state?.topicScores ?? [], today);
  return (
    <main className="mx-auto grid max-w-4xl gap-4 bg-[#f3f7f6] p-5 text-[#102b32] md:grid-cols-2">
      <header className="md:col-span-2">
        <Link href="/dashboard">← Dashboard</Link>
        <h1 className="mt-2 text-2xl font-bold">Study hub</h1>
        <p className="text-sm">{goalPercent(minutes[today] ?? 0, state?.profile.dailyMinutes ?? 120)}% of today’s goal</p>
      </header>
      <WeekChart log={minutes} today={today} />
      <a className="text-sm underline md:col-span-2" download="focus-history.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(minutesCsv(minutes))}`}>Download focus history</a>
      <StreakCard days={days} today={today} />
      <FocusTimer onDone={finishFocus} />
      <RemindersCard topics={topics} today={today} onReview={(name, ok) => {
        setTopics((list) => list.map((t) => (t.name === name ? review(t, ok, today) : t)));
        markToday();
      }} onRemove={(name) => setTopics((list) => removeTopic(list, name))} />
      <WeakReport topics={scored} />
      <button className="rounded-xl border p-3 text-sm font-semibold md:col-span-2" onClick={() => setTopics((list) => scheduleWeak(list, weakTopics(scored), today))}>Revise weak topics today</button>
      <div className="md:col-span-2">
        <AddTopic onAdd={(name, score) => setTopics((list) => [...list.filter((t) => t.name !== name), { name, score, gap: 1, due: today }])} />
      </div>
    </main>
  );
}
