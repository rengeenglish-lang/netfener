import Link from "next/link";
import { BookOpen, Headphones, PenLine } from "lucide-react";
import { CAMBRIDGE_SLOTS, CAMBRIDGE_TESTS, LEVELS, cambridgeTestHref, listeningPending, taskItems } from "@/content/cambridge-tests/registry";
import { savedTestRef } from "@/lib/saved-tests";
import { AddTestButton } from "@/components/saved-tests/AddTestButton";
import { KIDS_HOME } from "@/lib/kids";

type Level = (typeof LEVELS)[number];

export const releasedCount = (level: Level["id"]) => CAMBRIDGE_TESTS.filter((t) => t.level === level).length;

/** Released tests, then one "coming soon" card standing for every slot not yet published. */
const levelSlots = (level: Level["id"]) => {
  const n = releasedCount(level);
  return Array.from({ length: Math.min(n + 1, CAMBRIDGE_SLOTS[level]) }, (_, i) => i + 1);
};

/** One ESOL level: its header, the "Ekle" button for the whole set, and a card per test. */
export function LevelTests({ lv, saved, signedIn }: { lv: Level; saved: Set<string>; signedIn: boolean }) {
  return (
  <section id={lv.id} className="mt-10 scroll-mt-24">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl" style={{ background: `${lv.colour}22` }} aria-hidden="true">{lv.e}</span>
        <div>
          <h2 className="text-2xl font-black text-[color:var(--foreground)]" lang="en">{lv.name}</h2>
          <p className="text-sm font-bold text-[color:var(--muted)]">{lv.cefr} · {lv.age}</p>
        </div>
      </div>
      <div className="flex max-w-xl flex-col items-start gap-2 sm:items-end">
        <p className="text-sm text-[color:var(--muted)] sm:text-right">{lv.blurb}</p>
        <AddTestButton testRef={savedTestRef("cambridge", lv.id)} title={`${lv.name}, tüm testler`} saved={saved.has(savedTestRef("cambridge", lv.id))} signedIn={signedIn} goTo={KIDS_HOME} />
      </div>
    </div>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {levelSlots(lv.id).map((no) => {
        const test = CAMBRIDGE_TESTS.find((t) => t.level === lv.id && t.no === no);
        return (
          <article key={no} className={`flex flex-col rounded-3xl border-2 p-5 ${test ? "bg-[color:var(--surface)]" : "opacity-60"}`} style={{ borderColor: test ? `${lv.colour}55` : "var(--border)" }}>
            <p className="text-xs font-black uppercase tracking-wider" style={{ color: lv.colour }}>Test {no}</p>
            {test ? (
              <>
                <ul className="mt-3 flex-1 space-y-1.5 text-sm" lang="en">
                  {test.papers.map((paper) => {
                    const items = paper.parts.reduce((n, p) => n + taskItems(p.task), 0);
                    return (
                      <li key={paper.id} className="flex flex-wrap items-center gap-x-2">
                        {paper.id === "writing" ? <PenLine size={15} aria-hidden="true" /> : paper.id === "listening" ? <Headphones size={15} aria-hidden="true" /> : <BookOpen size={15} aria-hidden="true" />}
                        <span className="font-bold">{paper.name}</span>
                        <span className="text-[color:var(--muted)]">· {paper.minutes} min{items ? ` · ${items} Q` : ""}</span>
                      </li>
                    );
                  })}
                  {listeningPending(test) ? (
                    <li className="flex flex-wrap items-center gap-x-2 text-[color:var(--muted)]">
                      <Headphones size={15} aria-hidden="true" />
                      <span className="font-bold">Listening</span>
                      <span lang="tr">· Yakında</span>
                    </li>
                  ) : null}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {test.papers.map((paper) => (
                    <Link key={paper.id} href={cambridgeTestHref(test.id, test.papers.length > 1 ? paper.id : undefined)} className="rounded-full px-4 py-1.5 text-sm font-black text-white" style={{ background: lv.colour }} lang="en">
                      {test.papers.length > 1 ? paper.name : "Start"}
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm font-bold text-[color:var(--muted)]">
                {no === releasedCount(lv.id) + 1 && CAMBRIDGE_SLOTS[lv.id] - releasedCount(lv.id) > 1 ? `Test ${no}–${CAMBRIDGE_SLOTS[lv.id]} yakında` : "Yakında"}
              </p>
            )}
          </article>
        );
      })}
    </div>
  </section>
  );
}
