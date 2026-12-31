import Link from "next/link";
import { Compass } from "lucide-react";

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 no-underline ${light ? "text-white" : "text-[var(--ink)]"}`} aria-label="StudyPilot home">
      <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#21b6a8] text-[#093b38] shadow-sm">
        <Compass size={23} strokeWidth={2.3} aria-hidden="true" />
      </span>
      {!compact && <span className="font-display text-[19px] font-extrabold tracking-[-0.055em]">StudyPilot</span>}
    </Link>
  );
}

export function CountChip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-[11px] font-bold text-[var(--muted)]">{children}</span>;
}
