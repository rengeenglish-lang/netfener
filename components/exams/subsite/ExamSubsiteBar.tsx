"use client";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { sectionForPath, SUBSITE_SECTIONS } from "@/lib/exam-subsite";
import { ExamSubsiteSidebar } from "./ExamSubsiteSidebar";

type Exam = { slug: string; name: string; color: string };

/** A labelled, expandable mobile menu instead of an undiscoverable horizontal strip. */
export function ExamSubsiteBar({ exam, exams, tracks, hideSections = false, sharedOnly = false, wrapperClassName }: { exam: Exam; exams: Exam[]; tracks: { slug: string; label: string }[]; hideSections?: boolean; sharedOnly?: boolean; wrapperClassName?: string }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const current = sectionForPath(pathname, exam.slug);
  if (sharedOnly && !current) return null;
  return <div className={wrapperClassName}>
    <details key={pathname} ref={menu} className="exam-subsite-bar border-b border-[color:var(--border)] bg-[color:var(--surface)]" onKeyDown={event => {
      if (event.key === "Escape" && menu.current?.open) { event.stopPropagation(); menu.current.open = false; menu.current.querySelector("summary")?.focus(); }
    }}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-ring">
        <span><strong>{exam.name}</strong><span className="ml-2 text-sm text-[color:var(--muted)]">{SUBSITE_SECTIONS.find(s => s.key === current)?.label ?? "Sınav alanı"}</span></span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-bold">Bölümler <ChevronDown size={16} /></span>
      </summary>
      <div className="max-h-[65dvh] overflow-y-auto p-4" onClick={event => { if ((event.target as HTMLElement).closest("a") && menu.current) menu.current.open = false; }}>
        <ExamSubsiteSidebar exam={exam} exams={exams} tracks={tracks} hideSections={hideSections} />
      </div>
    </details>
  </div>;
}
