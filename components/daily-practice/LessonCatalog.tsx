"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { communicationModes } from "@/lib/daily-practice/cefr";
import type { CommunicationMode } from "@/lib/daily-practice/learning-types";
import styles from "./daily-practice.module.css";

export type CatalogItem = {
  id: string; title: string; description: string; module?: string;
  canDo?: string; mode?: CommunicationMode; detail: string;
};

export default function LessonCatalog({ items, locale, href, completed, trackProgress = completed !== undefined }: {
  items: CatalogItem[]; locale: string; href: (id: string) => string; completed?: string[]; trackProgress?: boolean;
}) {
  completed ??= [];
  const tr = locale === "tr";
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("");
  const [page, setPage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  // Remember the viewer's choice between visits; practice still works when storage is blocked.
  useEffect(() => { try { if (localStorage.getItem("practice:catalog:showAll") === "1") void Promise.resolve().then(() => setShowAll(true)); } catch { /* ignore */ } }, []);
  const toggleShowAll = (value: boolean) => { setShowAll(value); setPage(0); try { localStorage.setItem("practice:catalog:showAll", value ? "1" : "0"); } catch { /* ignore */ } };
  const modules = [...new Set(items.map(item => item.module || (tr ? "Başlangıç" : "Start here")))];
  const query = search.trim().toLocaleLowerCase("en");
  const filtered = items.filter(item => (!module || (item.module || (tr ? "Başlangıç" : "Start here")) === module)
    && (!query || `${item.title} ${item.description} ${item.canDo || ""} ${item.module || ""}`.toLocaleLowerCase("en").includes(query)));
  const pageSize = 9;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = showAll ? filtered : filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const canPage = filtered.length > pageSize;

  // Lessons are numbered in their suggested order, so learners can always see where they are.
  const order = new Map(items.map((item, index) => [item.id, index + 1]));
  const doneCount = items.filter(item => completed.includes(item.id)).length;
  const nextUp = items.find(item => !completed.includes(item.id)) ?? items[0];
  const percent = items.length ? Math.round(doneCount / items.length * 100) : 0;

  return <section aria-label={tr ? "Ders kütüphanesi" : "Lesson library"} className={styles.stack}>
    {nextUp && <div className={styles.continueBanner}>
      <div>
        <p className={styles.continueKicker}>{!trackProgress || doneCount === 0 ? (tr ? "Buradan başla" : "Start here") : doneCount === items.length ? (tr ? "Hepsini tamamladın — tekrar et" : "All done — review any lesson") : (tr ? "Kaldığın yerden devam et" : "Continue where you left off")}</p>
        <p className={styles.continueTitle}><span>{tr ? `Ders ${order.get(nextUp.id)}` : `Lesson ${order.get(nextUp.id)}`}</span> <b lang="en">{nextUp.title}</b></p>
        {trackProgress && <div className={styles.continueProgress}>
          <div className={styles.flowTrack} role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={doneCount} aria-label={tr ? "Tamamlanan dersler" : "Lessons completed"}><i style={{ width: `${Math.max(2, percent)}%` }} /></div>
          <small>{tr ? `${doneCount} / ${items.length} ders tamamlandı` : `${doneCount} of ${items.length} lessons completed`}</small>
        </div>}
      </div>
      <Link className={styles.primary} href={href(nextUp.id)}>{!trackProgress || doneCount === 0 ? (tr ? "Başla" : "Start") : (tr ? "Devam et" : "Continue")}<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>}
    <div className={styles.libraryTools}>
      <label className={styles.librarySearch}>
        <span>{tr ? "Derslerde ara" : "Find a lesson"}</span>
        <div><Search size={18} aria-hidden="true" /><input type="search" value={search} placeholder={tr ? "Konu veya hedef ara" : "Search a topic or goal"} onChange={event => { setSearch(event.target.value); setPage(0); }} /></div>
      </label>
      <label className={styles.libraryFilter}>
        <span>{tr ? "Modül" : "Module"}</span>
        <div><select value={module} onChange={event => { setModule(event.target.value); setPage(0); }}><option value="">{tr ? "Tüm modüller" : "All modules"}</option>{modules.map(item => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></div>
      </label>
    </div>
    <p className={styles.catalogSummary} role="status">{tr ? `${filtered.length} ders bulundu` : `${filtered.length} ${filtered.length === 1 ? "lesson" : "lessons"} to explore`}{completed.length > 0 && <span> · {completed.length} {tr ? "test tamamlandı" : "quizzes completed"}</span>}{canPage && <> · <button type="button" className={styles.catalogToggle} onClick={() => toggleShowAll(!showAll)}>{showAll ? (tr ? "Sayfalara böl" : "Show in pages") : (tr ? "Tümünü göster" : "Show all")}</button></>}</p>
    {visible.length ? <div className={styles.lessonGrid}>{visible.map(item => <article className={styles.lessonCard} key={item.id}>
      <div className={styles.catalogBadges}><span className={styles.lessonNumber}>{order.get(item.id)}</span><span className={styles.topicTag} lang="en">{item.module || (tr ? "Başlangıç" : "Start here")}</span>{completed.includes(item.id) && <span className={styles.catalogDone}><Check size={14} />{tr ? "Çalışıldı" : "Practised"}</span>}</div>
      <h2 lang="en">{item.title}</h2>
      <p lang="en">{item.canDo || item.description}</p>
      <div className={styles.catalogMeta}>{item.mode && <span>{communicationModes[item.mode][tr ? "tr" : "en"]}</span>}<span>{item.detail}</span></div>
      <Link className={styles.primary} href={href(item.id)}>{completed.includes(item.id) ? (tr ? "Tekrar çalış" : "Revisit lesson") : (tr ? "Dersi aç" : "Open lesson")}</Link>
    </article>)}</div> : <div className={styles.panel}><h2>{tr ? "Bu aramayla eşleşen ders yok." : "No lessons match just yet."}</h2><p className={styles.rule}>{tr ? "Başka bir kelime dene veya modül filtresini temizle." : "Try a different word or clear the module filter."}</p><button className={styles.secondary} onClick={() => { setSearch(""); setModule(""); setPage(0); }}>{tr ? "Filtreleri temizle" : "Clear filters"}</button></div>}
    {canPage && showAll && <nav className={styles.catalogPagination} aria-label={tr ? "Ders sayfaları" : "Lesson pages"}>
      <button className={styles.secondary} onClick={() => toggleShowAll(false)}>{tr ? `Sayfa başına ${pageSize} göster` : `Show ${pageSize} per page`}</button>
    </nav>}
    {canPage && !showAll && <nav className={styles.catalogPagination} aria-label={tr ? "Ders sayfaları" : "Lesson pages"}>
      <button className={styles.secondary} disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>{tr ? "Önceki" : "Previous"}</button>
      <div>{Array.from({ length: pageCount }, (_, index) => <button key={index} aria-current={index === currentPage ? "page" : undefined} aria-label={tr ? `Sayfa ${index + 1}` : `Page ${index + 1}`} onClick={() => setPage(index)}>{index + 1}</button>)}</div>
      <button className={styles.secondary} disabled={currentPage === pageCount - 1} onClick={() => setPage(currentPage + 1)}>{tr ? "Sonraki" : "Next"}</button>
      <button className={styles.secondary} onClick={() => toggleShowAll(true)}>{tr ? `Tümünü göster (${filtered.length})` : `Show all (${filtered.length})`}</button>
    </nav>}
  </section>;
}

type QuizItem = { id: string; questions?: unknown[]; words?: unknown[] };
export function useQuizCompletions(scope: string, lessons: QuizItem[]) {
  const [completed, setCompleted] = useState<string[]>([]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const result: string[] = [];
      try {
        for (const lesson of lessons) {
          const saved: unknown = JSON.parse(localStorage.getItem(`${scope}:${lesson.id}`) || "null");
          const answers = Array.isArray(saved) ? saved : saved && typeof saved === "object" && "answers" in saved ? saved.answers : null;
          const expected = lesson.questions?.length || lesson.words?.length || 0;
          if (expected && Array.isArray(answers) && answers.length === expected && answers.every(item => Number.isInteger(item) && item >= 0 && item < 4)) result.push(lesson.id);
        }
      } catch { /* Practice is still available when browser saving is unavailable. */ }
      setCompleted(result);
    });
    return () => cancelAnimationFrame(frame);
  }, [lessons, scope]);
  return completed;
}
