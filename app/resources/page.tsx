"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2, Clock3, ExternalLink, ListVideo, Search, ShieldCheck, Sparkles, Youtube } from "lucide-react";
import { useStudyPilot } from "@/components/providers";
import { examCatalog, subjectsForExam, topicsForExam } from "@/lib/catalog";
import { freeTestSeries } from "@/lib/test-series";
import { filterVerifiedTelegram } from "@/lib/telegram";
import { filterVideos, type VideoDurationFilter, type VideoKindFilter, type VideoSortOrder } from "@/lib/video-filters";
import type { StudyTopic } from "@/lib/types";

type Video = { id: string; kind: "youtube_video" | "youtube_playlist"; title: string; url: string; channelName: string; views?: number; duration?: string; publishedAt?: string; trusted: boolean; rankScore: number };
type VideoResult = { configured: boolean; query: string; searchUrl: string; videos: Video[] };
const initialVideo: VideoResult = { configured: false, query: "", searchUrl: "", videos: [] };
const cbseExamIds = new Set(["cbse-class-10", "cbse-class-12"]);

function statusLabel(topic: StudyTopic): string | undefined {
  switch (topic.syllabusStatus) {
    case "formative-only": return "Formative-only";
    case "project-map-only": return "Project / map work";
    case "board-and-project": return "Board + project";
    default: return undefined;
  }
}

export default function ResourcesPage() {
  const { state, ready, mode } = useStudyPilot();
  const [examId, setExamId] = useState("jee-main");
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [videos, setVideos] = useState<VideoResult>(initialVideo);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [videoKind, setVideoKind] = useState<VideoKindFilter>("all");
  const [duration, setDuration] = useState<VideoDurationFilter>("any");
  const [sort, setSort] = useState<VideoSortOrder>("relevance");

  useEffect(() => {
    if (!state) return;
    const nextExam = state.profile.examId || state.selectedExamId || "jee-main";
    setExamId(nextExam);
    setSubjectId(cbseExamIds.has(nextExam) ? "" : state.selectedSubjectId || subjectsForExam(nextExam)[0]?.id || "");
  }, [state]);

  const subjects = useMemo(() => subjectsForExam(examId), [examId]);
  const allTopics = useMemo(() => topicsForExam(examId), [examId]);
  const topics = useMemo(() => allTopics.filter(topic => !subjectId || topic.subjectId === subjectId), [allTopics, subjectId]);
  const topic = topics.find(item => item.id === topicId) ?? topics[0];
  const materials = freeTestSeries.filter(item => item.examId === examId && (!subjectId || !item.subjectId || item.subjectId === subjectId));
  const channels = filterVerifiedTelegram(examId, subjectId);
  const score = state?.topicScores.find(item => item.topicId === topic?.id);
  const filteredVideos = useMemo(() => filterVideos(videos.videos, { query, kind: videoKind, duration, sort }), [videos.videos, query, videoKind, duration, sort]);
  const isCbse = cbseExamIds.has(examId);

  useEffect(() => {
    if (!topic) return;
    setTopicId(topic.id);
    let active = true;
    setLoading(true);
    setError("");
    fetch(`/api/resources/videos?examId=${encodeURIComponent(examId)}&topicId=${encodeURIComponent(topic.id)}`, { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Video search is temporarily unavailable.");
        return data as VideoResult;
      })
      .then(data => { if (active) setVideos(data); })
      .catch(reason => {
        if (active) {
          setVideos(initialVideo);
          setError(reason instanceof Error ? reason.message : "Video search is temporarily unavailable.");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [examId, topic?.id]);

  const changeExam = (next: string) => {
    setExamId(next);
    setSubjectId(cbseExamIds.has(next) ? "" : subjectsForExam(next)[0]?.id ?? "");
    setTopicId("");
    setVideos(initialVideo);
  };
  const changeSubject = (next: string) => { setSubjectId(next); setTopicId(""); setVideos(initialVideo); };
  const openExternal = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

  if (!ready || !state) return <main className="grid min-h-screen place-items-center bg-[#f3f7f6] text-sm text-slate-500">Preparing your study library…</main>;

  return (
    <main className="min-h-screen bg-[#f3f7f6] text-[#17373c]">
      <header className="border-b border-[#dfe9e6] bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-[#31575a] no-underline"><ArrowLeft size={16}/> StudyPilot</Link><span className="rounded-full bg-[#eaf7f3] px-3 py-1.5 text-[11px] font-bold text-[#177d74]">{mode === "account" ? "Account workspace" : "Demo · local data"}</span></div></header>
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-[#168b80]"><BookOpen size={15}/> Study library</p><h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Understand the topic. Keep the syllabus moving.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Find a focused video, then reinforce it with free papers and practice from curated sources. Pick one topic and use the short study loop below.</p></div><Link href="/dashboard" className="inline-flex items-center gap-2 self-start rounded-xl bg-[#143a3e] px-4 py-3 text-sm font-bold text-white no-underline md:self-auto">Back to my plan <ArrowUpRight size={15}/></Link></div>

        <section className="mt-7 rounded-2xl border border-[#dce9e5] bg-white p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-bold text-slate-600">Exam pathway<select value={examId} onChange={event => changeExam(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800">{examCatalog.map(exam => <option key={exam.id} value={exam.id}>{exam.name}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-600">Subject<select value={subjectId} onChange={event => changeSubject(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800"><option value="">All subjects in this syllabus</option>{subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-600">Syllabus topic · {topics.length} chapters available<select value={topic?.id ?? ""} onChange={event => setTopicId(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800">{topics.map(item => <option key={item.id} value={item.id}>{subjectId ? item.name : `${item.name} — ${item.subjectName}`}</option>)}</select></label>
          </div>
          {isCbse && <p className="mt-3 text-xs leading-5 text-slate-600">Complete CBSE 2026–27 {examId === "cbse-class-10" ? "Class 10 core syllabus" : "Class 12 PCM syllabus"}: {allTopics.length} chapters across {subjects.length} subjects. Every listed chapter is part of the roadmap. <a className="font-bold text-[#168b80]" href="https://cbseacademic.nic.in/curriculum_2027.html" target="_blank" rel="noreferrer">See official CBSE curriculum ↗</a></p>}
        </section>

        {topic && <section className="mt-5 rounded-2xl bg-[#143a3e] p-5 text-white sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-wider text-[#7edac6]">Selected topic · {topic.subjectName}</p><h2 className="mt-1 font-display text-2xl font-extrabold">{topic.name}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">{topic.description}</p>{statusLabel(topic) && <span className="mt-2 inline-flex rounded-full bg-amber-200/15 px-2.5 py-1 text-[10px] font-bold text-amber-100">{statusLabel(topic)}</span>}</div>{score && <div className="rounded-xl bg-white/10 px-4 py-3"><span className="text-[10px] font-semibold uppercase tracking-wide text-white/70">Your demo check</span><p className="mt-1 text-lg font-extrabold">{score.score}% <span className="text-xs font-semibold text-[#7edac6]">{score.band}</span></p></div>}</div><div className="mt-5 grid gap-2 border-t border-white/15 pt-4 text-xs text-white/80 sm:grid-cols-3"><p><span className="font-bold text-white">1.</span> Watch one targeted explanation (10–25 min).</p><p><span className="font-bold text-white">2.</span> Close the video and recall the key idea.</p><p><span className="font-bold text-white">3.</span> Solve 10–15 questions, then review mistakes.</p></div></section>}

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#e1ebe8] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d04f46]"><Youtube size={16}/> Topic videos</p><h2 className="mt-1 font-display text-xl font-extrabold">Watch to understand, not just to finish.</h2><p className="mt-1 text-xs text-slate-500">{loading ? "Finding relevant videos…" : videos.configured ? "Live YouTube results · trusted educator channels prioritized" : "YouTube search handoff · no API key configured"}</p></div><span className="rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-bold text-slate-500">{filteredVideos.length} of {videos.videos.length} results</span></div>
              {error && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{error} You can still open a topic search directly.</p>}
              {videos.videos.length > 0 && <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-[11px] font-bold text-slate-600">Search title or channel<span className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-slate-500"><Search size={14}/><input aria-label="Filter video titles or channels" value={query} onChange={event => setQuery(event.target.value)} placeholder="Type to filter" className="min-w-0 w-full bg-transparent text-xs outline-none"/></span></label>
                <label className="text-[11px] font-bold text-slate-600">Content type<select aria-label="Filter by video or playlist" value={videoKind} onChange={event => setVideoKind(event.target.value as VideoKindFilter)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"><option value="all">Videos and playlists</option><option value="youtube_video">Videos only</option><option value="youtube_playlist">Playlists only</option></select></label>
                <label className="text-[11px] font-bold text-slate-600">Video length<select aria-label="Filter by video length" value={duration} onChange={event => setDuration(event.target.value as VideoDurationFilter)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"><option value="any">Any length</option><option value="under-10">Under 10 minutes</option><option value="10-20">10–20 minutes</option><option value="over-20">Over 20 minutes</option></select></label>
                <label className="text-[11px] font-bold text-slate-600">Sort results<select aria-label="Sort video results" value={sort} onChange={event => setSort(event.target.value as VideoSortOrder)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"><option value="relevance">Most relevant</option><option value="views">Most viewed</option><option value="newest">Newest</option><option value="trusted">Trusted channels first</option></select></label>
              </div>}
              {filteredVideos.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{filteredVideos.map(video => <article key={`${video.kind}-${video.id}`} className="rounded-xl border border-[#e6eeeb] p-4"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700">{video.kind === "youtube_playlist" ? <span className="inline-flex items-center gap-1"><ListVideo size={12}/> Playlist</span> : "Video"}</span>{video.trusted && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#168b80]"><ShieldCheck size={12}/> Trusted channel</span>}</div><h3 className="mt-3 line-clamp-2 text-sm font-extrabold">{video.title}</h3><p className="mt-1 text-xs text-slate-500">{video.channelName}{video.duration ? ` · ${video.duration}` : ""}{typeof video.views === "number" ? ` · ${video.views.toLocaleString()} views` : ""}</p><button onClick={() => openExternal(video.url)} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#f2f8f6] px-3 py-2 text-xs font-bold text-[#167e75]">Open on YouTube <ExternalLink size={13}/></button></article>)}</div> : <div className="mt-5 rounded-xl bg-[#f7faf9] p-5"><p className="text-sm font-bold">{loading ? "Searching for a helpful explanation…" : "Start with a focused search"}</p><p className="mt-1 text-xs leading-5 text-slate-500">{videos.configured ? "No matching live results were returned for these filters." : "Live API search is not configured, so this opens YouTube directly instead of showing made-up results."}</p>{topic && <button onClick={() => videos.searchUrl ? openExternal(videos.searchUrl) : openExternal(`https://www.youtube.com/results?search_query=${encodeURIComponent(`${examCatalog.find(item => item.id === examId)?.name} ${topic.subjectName} ${topic.name} explained`)}`)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#143a3e] px-3 py-2.5 text-xs font-bold text-white"><Search size={14}/> Search YouTube for {topic.name}<ExternalLink size={12}/></button>}</div>}
            </section>

            <section className="rounded-2xl border border-[#e1ebe8] bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Sparkles size={17} className="text-[#178c81]"/><div><p className="text-xs font-bold uppercase tracking-wider text-[#168b80]">Free syllabus practice</p><h2 className="mt-1 font-display text-xl font-extrabold">Turn the lesson into exam-ready recall.</h2></div></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{materials.map(item => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className="rounded-xl border border-[#e6eeeb] p-4 no-underline transition hover:border-[#b9dcd4] hover:bg-[#f8fbfa]"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-[#edf7f4] px-2 py-1 text-[10px] font-bold text-[#24776f]">{item.isOfficial ? "Official source" : "Free resource"}</span><ExternalLink size={14} className="text-slate-400"/></div><h3 className="mt-3 text-sm font-extrabold text-[#193b40]">{item.title}</h3><p className="mt-1 text-xs font-semibold text-slate-500">{item.provider}</p><p className="mt-2 text-xs leading-5 text-slate-500">{item.description}</p><p className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[#168b80]"><CheckCircle2 size={12}/> Reviewed {item.verifiedAt}</p></a>)}</div>{!materials.length && <p className="mt-4 text-sm text-slate-500">No curated papers are listed for this subject yet. Try the topic-video search above.</p>}</section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-[#e1ebe8] bg-white p-5"><div className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#168b80]"/><h2 className="font-display text-lg font-extrabold">Public educator channels</h2></div><p className="mt-1 text-xs leading-5 text-slate-500">Only reviewed public links are listed. Student submissions are not shown here.</p><div className="mt-4 space-y-3">{channels.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="block rounded-xl border border-[#e6eeeb] p-3 no-underline hover:bg-[#f8fbfa]"><div className="flex items-center justify-between gap-2"><span className="text-sm font-bold text-[#193b40]">{link.name}</span><ExternalLink size={13} className="text-slate-400"/></div><p className="mt-1 text-xs text-slate-500">{link.description}</p><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#168b80]"><ShieldCheck size={11}/> Public link · checked {link.verifiedAt}</span></a>)}{channels.length === 0 && <p className="rounded-xl bg-[#f7faf9] p-3 text-xs leading-5 text-slate-500">No public channel is listed for this exam and subject. We prefer no link to an unverified one.</p>}</div></section>
            <section className="rounded-2xl bg-[#e6f5f1] p-5"><p className="flex items-center gap-2 text-sm font-extrabold"><Clock3 size={16} className="text-[#168b80]"/> A faster, stickier study loop</p><ol className="mt-3 space-y-2 text-xs leading-5 text-slate-600"><li><b>10–25 min:</b> one concept video, at 1× speed.</li><li><b>2 min:</b> explain the core idea without notes.</li><li><b>15–25 min:</b> solve a small set of questions.</li><li><b>3 min:</b> note one mistake to revisit tomorrow.</li></ol><p className="mt-3 text-[10px] leading-4 text-slate-500">A shorter focused cycle often beats racing through long playlists. Adjust breaks to your needs.</p></section>
            <section className="rounded-2xl border border-[#e1ebe8] bg-white p-5"><p className="text-sm font-extrabold">Keep the next task close</p><p className="mt-1 text-xs leading-5 text-slate-500">Use your roadmap to turn materials into a manageable daily goal.</p><Link href="/dashboard" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#168b80] no-underline">Open roadmap <ArrowUpRight size={14}/></Link></section>
          </aside>
        </section>
      </div>
    </main>
  );
}
