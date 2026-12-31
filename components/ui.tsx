import type { ReactNode } from "react";
import { ArrowUpRight, Check, Clock3, Info, Sparkles } from "lucide-react";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="font-display text-[27px] font-bold leading-tight tracking-[-0.045em] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-2 max-w-[700px] text-[14px] leading-6 text-[var(--muted)]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StrengthBadge({ band }: { band: "Weak" | "Average" | "Strong" }) {
  const styles = band === "Weak" ? "pill-coral" : band === "Average" ? "pill-amber" : "pill-mint";
  return <span className={`pill ${styles}`}>{band}</span>;
}

export function ProgressBar({ value, label, compact = false }: { value: number; label?: string; compact?: boolean }) {
  const bounded = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div>
      {(label || !compact) && <div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="text-[var(--muted)]">{label ?? "Progress"}</span><span className="font-semibold tabular-nums">{bounded}%</span></div>}
      <div className="progress-track" role="progressbar" aria-label={label ?? "Progress"} aria-valuenow={bounded} aria-valuemin={0} aria-valuemax={100} style={compact ? { height: 5 } : undefined}>
        <div className="progress-fill" style={{ width: `${bounded}%` }} />
      </div>
    </div>
  );
}

export function InfoCallout({ title, children, tone = "neutral" }: { title?: string; children: ReactNode; tone?: "neutral" | "warning" | "success" }) {
  const palette = tone === "warning" ? "border-amber-300/60 bg-amber-50/80 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100" : tone === "success" ? "border-teal-300/50 bg-teal-50/70 text-teal-950 dark:border-teal-900/60 dark:bg-teal-950/20 dark:text-teal-100" : "border-[var(--line)] bg-[var(--surface-alt)] text-[var(--ink)]";
  return (
    <div className={`flex gap-3 rounded-[14px] border px-4 py-3 text-[13px] leading-5 ${palette}`}>
      <Info size={16} className="mt-[2px] shrink-0 opacity-75" aria-hidden="true" />
      <div>{title && <p className="mb-0.5 font-bold">{title}</p>}{children}</div>
    </div>
  );
}

export function ModeBadge({ kind, children }: { kind: "demo" | "live" | "ai"; children: ReactNode }) {
  const icon = kind === "ai" ? <Sparkles size={12} /> : kind === "live" ? <Check size={12} /> : <Clock3 size={12} />;
  const palette = kind === "ai" ? "pill-mint" : kind === "live" ? "pill-mint" : "pill-neutral";
  return <span className={`pill ${palette}`}>{icon}{children}</span>;
}

export function ExternalLinkLabel({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center gap-1">{children}<ArrowUpRight size={13} aria-hidden="true" /></span>;
}

export function BlankState({ icon, title, copy, action }: { icon?: ReactNode; title: string; copy: string; action?: ReactNode }) {
  return <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-10 text-center"><span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--pilot-surface)] text-[var(--pilot-strong)]">{icon ?? <Sparkles size={20} />}</span><h3 className="font-display text-base font-bold">{title}</h3><p className="mt-2 max-w-[440px] text-[13px] leading-5 text-[var(--muted)]">{copy}</p>{action && <div className="mt-5">{action}</div>}</div>;
}
