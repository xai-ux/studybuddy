import Link from "next/link";
import { ArrowDownRight, ArrowRight, Check, Clock3, Flame, LineChart, Play, ShieldCheck, Sparkles, Target, Zap } from "lucide-react";
import { Brand } from "@/components/brand";

const pathways = ["CBSE Class 10 & 12", "JEE Main", "NEET UG", "UPSC CSE", "SSC CGL", "Coding & DSA"];

function PreviewPanel() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="absolute -left-5 top-[15%] hidden h-[88px] w-[170px] -rotate-3 rounded-2xl border border-[#dce9e5] bg-white p-3 shadow-[0_18px_54px_rgba(18,53,54,.12)] lg:block">
        <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e4f7f3] text-[#168f85]"><Target size={17}/></span><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#73888b]">Topic clarity</p><p className="font-display text-[17px] font-extrabold text-[#12343a]">72<span className="text-[11px] text-[#7f9395]">/100</span></p></div></div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#edf2ef]"><div className="h-full w-[72%] rounded-full bg-[#21b6a8]"/></div>
      </div>
      <div className="absolute -right-2 top-[28%] z-10 hidden rotate-2 rounded-2xl border border-[#dce9e5] bg-white px-4 py-3 shadow-[0_18px_54px_rgba(18,53,54,.12)] sm:block">
        <div className="flex items-center gap-2 text-[11px] font-bold text-[#147e75]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e4f7f3]"><Flame size={13}/></span> 6 day rhythm</div>
      </div>
      <div className="overflow-hidden rounded-[26px] border border-[#dce8e5] bg-white shadow-[0_30px_100px_rgba(17,55,56,.15)]">
        <div className="flex items-center justify-between border-b border-[#edf2f0] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e2f6f2] text-[#138e83]"><Sparkles size={17}/></span><div><p className="font-display text-[13px] font-extrabold text-[#17393f]">Today, in focus</p><p className="text-[10px] text-[#78898c]">Aarav’s JEE Main plan · 2h available</p></div></div>
          <span className="rounded-full bg-[#e9f7f2] px-3 py-1 text-[10px] font-bold text-[#16867d]">68% complete</span>
        </div>
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#73878a]">Your next hour</p><h3 className="mt-1 font-display text-[21px] font-extrabold tracking-[-.04em] text-[#15393e] sm:text-[24px]">Make electrostatics click.</h3></div><span className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#f2f8f6] text-[#168c83] sm:flex"><ArrowDownRight size={20}/></span></div>
          <div className="space-y-3">
            {[
              { done: true, title: "Recall the field & potential formulae", meta: "12 min · Learn", tag: "Done" },
              { done: false, title: "Watch 2 focused examples", meta: "22 min · Video", tag: "Next up" },
              { done: false, title: "Practise 15 short questions", meta: "36 min · Practice", tag: "15 Qs" },
            ].map(item => <div key={item.title} className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 ${item.done ? "border-[#e1eeea] bg-[#f8fbfa]" : "border-[#dcece8] bg-white"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${item.done ? "border-[#21b6a8] bg-[#21b6a8] text-[#083431]" : "border-[#d4e3df] text-transparent"}`}><Check size={14}/></span>
              <div className="min-w-0 flex-1"><p className={`truncate text-[12px] font-bold ${item.done ? "text-[#77908c] line-through" : "text-[#193b40]"}`}>{item.title}</p><p className="mt-0.5 text-[10px] text-[#829393]">{item.meta}</p></div>
              <span className={`hidden rounded-full px-2 py-1 text-[9px] font-bold sm:block ${item.done ? "bg-[#e7f5f0] text-[#2f8676]" : "bg-[#e3f6f2] text-[#16867d]"}`}>{item.tag}</span>
            </div>)}
          </div>
          <div className="mt-5 rounded-2xl bg-[#f7f9f8] p-3.5">
            <div className="flex items-center justify-between text-[10px]"><span className="font-semibold text-[#657b7f]">Today’s focus time</span><span className="font-bold text-[#1b4549]">1h 14m <span className="font-medium text-[#849597]">/ 2h</span></span></div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#e6eeeb]"><div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#21b6a8] to-[#83d7b7]"/></div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 left-[13%] hidden -rotate-2 items-center gap-2 rounded-2xl border border-[#e8e5f2] bg-white px-3.5 py-2.5 shadow-[0_12px_34px_rgba(18,53,54,.09)] sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f2efff] text-[#8274ce]"><LineChart size={16}/></span><span><span className="block text-[9px] font-bold uppercase tracking-[.1em] text-[#828092]">Score trend</span><span className="font-display text-[14px] font-extrabold text-[#273e43]">+12 points</span></span></div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f3f7f6] text-[#102b32]">
      <header className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between px-5 py-5 md:px-8 md:py-6">
        <Brand />
        <nav className="hidden items-center gap-8 md:flex"><a href="#how-it-works" className="text-[13px] font-semibold text-[#61777b] no-underline hover:text-[#163e42]">How it works</a><a href="#pathways" className="text-[13px] font-semibold text-[#61777b] no-underline hover:text-[#163e42]">Study paths</a><Link href="/dashboard" className="text-[13px] font-semibold text-[#51696d] no-underline hover:text-[#163e42]">Open demo</Link></nav>
        <Link className="btn-primary !min-h-[40px] !rounded-[11px] !px-[14px] !text-[12px]" href="/onboarding">Make a study plan <ArrowRight size={14}/></Link>
      </header>
      <section className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 pb-20 pt-9 md:px-8 md:pb-28 md:pt-14 lg:grid-cols-[.9fr_1.1fr] lg:gap-14">
        <div className="relative z-10 animate-enter">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d9e8e4] bg-white/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.13em] text-[#4c7374]"><span className="h-1.5 w-1.5 rounded-full bg-[#21b6a8]"/>A calm command centre for exam prep</div>
          <h1 className="mt-6 max-w-[610px] font-display text-[43px] font-extrabold leading-[1.05] tracking-[-.065em] text-[#112f35] sm:text-[56px] lg:text-[64px]">Your next hour,<br/><span className="relative inline-block text-[#15988e]">thoughtfully mapped<span className="absolute -bottom-1 left-0 h-[6px] w-full rounded-full bg-[#b9ece2] opacity-70"/></span></h1>
          <p className="mt-6 max-w-[480px] text-[15px] leading-7 text-[#657c80] sm:text-[16px]">A study mentor that learns where you are, shows you what to work on next, and helps you keep a steady rhythm—one manageable day at a time.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"><Link className="btn-primary min-h-[50px] !rounded-[14px] !px-[20px]" href="/onboarding"><span>Explore the free demo</span><Play size={15} fill="currentColor"/></Link><Link className="btn-secondary min-h-[48px] !rounded-[14px] !px-[17px]" href="/onboarding">Review study setup <ArrowRight size={15}/></Link></div>
          <div className="mt-5 flex items-center gap-2 text-[11px] text-[#758b8d]"><ShieldCheck size={15} className="text-[#238f84]"/>Demo runs immediately. Student accounts are private and saved with Supabase.</div>
          <div className="mt-11 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#dce8e5] pt-5 text-[11px] font-semibold text-[#7b8e8e]"><span className="inline-flex items-center gap-1.5"><Clock3 size={14}/>Built around your daily hours</span><span className="inline-flex items-center gap-1.5"><Zap size={13}/>Weak topics first</span></div>
        </div>
        <div className="relative pt-2 lg:pl-5"><div className="absolute -right-10 -top-12 h-[470px] w-[470px] rounded-full bg-[radial-gradient(circle,rgba(156,227,215,.34)_0%,rgba(156,227,215,0)_69%)]"/><PreviewPanel/></div>
      </section>
      <section id="how-it-works" className="relative border-y border-[#dfeae7] bg-white/65 py-16 md:py-20"><div className="mx-auto grid max-w-[1320px] gap-10 px-5 md:px-8 lg:grid-cols-[.7fr_1.3fr] lg:gap-16"><div><p className="eyebrow">A plan with a reason</p><h2 className="mt-3 max-w-[360px] font-display text-[31px] font-bold leading-[1.13] tracking-[-.05em] text-[#12353a] sm:text-[38px]">Build consistency from what you know now.</h2><p className="mt-4 max-w-[380px] text-[14px] leading-6 text-[#667d80]">No guesswork calendar. StudyPilot starts with a short topic check, makes a practical plan and adjusts when your scores change.</p></div><div className="grid gap-4 sm:grid-cols-3">{[
        { id:"01", title:"See your starting point", copy:"Quick mixed-difficulty MCQs turn topics into clear strengths and gentle next steps.", icon:<Target size={17}/> },
        { id:"02", title:"Know what to do today", copy:"Your deadline and study hours shape a realistic roadmap with practice and revision.", icon:<Clock3 size={17}/> },
        { id:"03", title:"Learn, check, adjust", copy:"Materials, timed tests and a friendly mentor help the plan keep up with your progress.", icon:<Sparkles size={17}/> },
      ].map(item=><article key={item.id} className="rounded-[19px] border border-[#e1ebe8] bg-white px-5 py-5 shadow-[0_5px_22px_rgba(22,55,60,.035)]"><div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e3f6f2] text-[#168e85]">{item.icon}</span><span className="font-display text-[12px] font-extrabold tracking-[.11em] text-[#a4b5b3]">{item.id}</span></div><h3 className="mt-5 font-display text-[15px] font-extrabold text-[#183b40]">{item.title}</h3><p className="mt-2 text-[12px] leading-5 text-[#75898b]">{item.copy}</p></article>)}</div></div></section>
      <section id="pathways" className="mx-auto max-w-[1320px] px-5 py-14 md:px-8 md:py-17"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow">Made for the route you’re on</p><h2 className="mt-3 font-display text-[29px] font-bold tracking-[-.045em] text-[#12363b]">One workspace. Many goals.</h2></div><Link href="/onboarding" className="inline-flex items-center gap-2 text-[13px] font-bold text-[#158f84] no-underline hover:text-[#0d625d]">Choose your study path <ArrowRight size={15}/></Link></div><div className="mt-7 flex flex-wrap gap-2.5">{pathways.map(item=><span key={item} className="rounded-full border border-[#d9e7e3] bg-white px-4 py-2 text-[12px] font-semibold text-[#506a6e] shadow-[0_3px_12px_rgba(22,55,60,.03)]">{item}</span>)}</div></section>
      <footer className="border-t border-[#deebe7] bg-white/60"><div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-6 text-[11px] text-[#788d8e] sm:flex-row sm:items-center sm:justify-between md:px-8"><Brand/><p>StudyPilot · Built for steady progress, not all-nighters.</p><div className="flex gap-4"><Link href="/dashboard" className="text-[#567174] no-underline">Open demo</Link><Link href="/onboarding" className="text-[#567174] no-underline">Explore demo</Link></div></div></footer>
    </main>
  );
}
