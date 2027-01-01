import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Gamepad2, Languages, Layers, Lock, Mic } from "lucide-react";
import { AccessBadge } from "@/components/access/AccessBadge";
import { PreviewButton } from "@/components/access/PreviewButton";
import { ToolAddButton } from "@/components/access/ToolAddButton";
import { ADDABLE_TOOLS, type AddableTool } from "@/lib/addable-tools";
import { addedToolKeys } from "@/server/services/added-tools.service";
import { getPlanAccess } from "@/server/services/plans.service";
import { NETFENER_EBOOKS } from "@/lib/netfener-ebooks";
import { PageHero } from "@/components/ui/PageHero";
import { ExamAddButton } from "@/components/exams/ExamAddButton";
import { EXAM_CARDS } from "@/lib/exam-picks";
import { slugForCode, type InterestCode } from "@/lib/exam-interests";
import { subsiteHref } from "@/lib/exam-subsite";
import { KIDS_HOME } from "@/lib/kids";
import { AP_HOME } from "@/lib/ap";
import { getAuthContext } from "@/server/auth/context";
import { examLimit, myExamKeys } from "@/server/services/exam-picks.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "İngilizce Sınavlar", "English Exams"),
    description: t(locale, "IELTS, TOEFL, YDS, YÖKDİL ve ESOL (Cambridge English): sınavını ekle, kendi panelinde çalışmaya başla.", "IELTS, TOEFL, YDS, YÖKDİL and ESOL (Cambridge English): add your exam and start studying in your own dashboard."),
    alternates: { canonical: "/exams" },
  };
}

export default async function ExamsIndexPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  // The AP card opens the student's AP dashboard (sign-in first for visitors); teachers and admins their AP area.
  const apHref = user && user.role !== "STUDENT" ? "/admin/ap" : AP_HOME;
  const [mine, limit] = user ? await Promise.all([myExamKeys(user.id), examLimit(user)]) : [[] as string[], 1];
  const [access, tools] = await Promise.all([getPlanAccess(user), user ? addedToolKeys(user.id) : Promise.resolve([])]);
  // A plan with the lessons opens every exam; without one each exam is a free preview of its first topics.
  const hasPlan = access.can("KONU_ANLATIMI");
  const TOOL_ICONS: Record<AddableTool["icon"], typeof Mic> = { practice: Mic, cards: Layers, games: Gamepad2, dictionary: Languages };
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Sınavlar", "Exams")}</p>
        <h1 className="page-title">{L("Hangi sınava hazırlanıyorsun?", "Which exam are you preparing for?")}</h1>
        <p className="page-copy">
          {locale === "en" ? <><strong>Add</strong> your exam and your dashboard opens for it straight away. {limit > 1 ? "With Gold you can add more than one exam." : "Without Gold you add one exam; with Gold you can add more than one."}</> : <>Sınavını <strong>Ekle</strong>; panelin o sınav için hemen açılır. {limit > 1 ? "Gold ile birden fazla sınav ekleyebilirsin." : "Gold olmadan bir sınav eklenir; Gold ile birden fazla sınav ekleyebilirsin."}</>}
        </p>
      </PageHero>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {EXAM_CARDS.map((card) => {
          const added = mine.includes(card.key);
          return (
            <article key={card.key} className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6" style={{ borderColor: `${card.colour}55` }}>
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-12 w-fit items-center rounded-2xl px-4 text-lg font-black" style={{ background: card.soft, color: card.colour }}>{card.key === "ESOL" ? "ESOL" : card.name.split(" ")[0]}</span>
                <AccessBadge kind={hasPlan ? "owned" : "preview"} locale={locale} />
              </div>
              <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]">{L(card.name, card.nameEn)}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-[color:var(--muted)]">{L(card.copy, card.copyEn)}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {card.key === "ESOL" ? (
                  // ESOL is added one level at a time (Starters … B1 Preliminary).
                  added ? (
                    <Link href={KIDS_HOME} className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: card.colour }}>{L("Eklendi · Aç", "Added · Open")} <ArrowRight size={16} aria-hidden="true" /></Link>
                  ) : (
                    <Link href="/esol" className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: card.colour }}>{L("Ekle · seviye seç", "Add · choose a level")} <ArrowRight size={16} aria-hidden="true" /></Link>
                  )
                ) : (
                  <ExamAddButton code={card.key} name={L(card.name, card.nameEn)} colour={card.colour} added={added} dashboardHref={subsiteHref(slugForCode(card.key as InterestCode))} />
                )}
                {hasPlan ? null : (
                  <PreviewButton
                    name={L(`${card.name} önizlemesi`, `${card.nameEn} preview`)}
                    previewHref={card.key === "ESOL" ? "/esol" : `/konu-anlatim?exam=${slugForCode(card.key as InterestCode)}`}
                    signedIn={Boolean(user)}
                    itemWord={card.key === "ESOL" ? ["test", "tests"] : ["konu", "topics"]}
                  />
                )}
              </div>
            </article>
          );
        })}
        <article lang="en" className="flex flex-col rounded-3xl border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-6">
          <Link href={apHref} className="flex h-12 w-fit items-center rounded-2xl bg-slate-100 px-4 text-lg font-black text-slate-800" aria-label="Open my AP dashboard">AP</Link>
          <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]">College Board AP Exams</h2>
          <p className="mt-2 flex-1 text-sm leading-6 text-[color:var(--muted)]">Every AP exam: timed practice mocks, teacher marking and score reports, for students and teachers. No Netfener plan needed.</p>
          <div className="mt-5">
            <Link href={apHref} className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-5 py-2.5 text-sm font-black text-white">View AP exams <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </article>
      </div>

      <section id="araclar" className="mt-14 scroll-mt-24" aria-labelledby="tools-title">
        <p className="eyebrow">{L("Her sınav için", "For every exam")}</p>
        <h2 id="tools-title" className="text-2xl font-black sm:text-3xl">{L("Ücretsiz araçlar", "Free tools")}</h2>
        <p className="mt-2 max-w-2xl text-[color:var(--muted)]">{L("Hepsi ücretsiz. Ekle dediğin araçlar menünde görünür; istediğin zaman çıkarabilirsin.", "All free. The tools you add show in your menu; you can take them out any time.")}</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADDABLE_TOOLS.map((tool) => {
            const Icon = TOOL_ICONS[tool.icon];
            return (
              <article key={tool.key} className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6" style={{ borderColor: `${tool.colour}40` }}>
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: tool.colour }}><Icon size={22} aria-hidden="true" /></span>
                  <AccessBadge kind="free" locale={locale} />
                </div>
                <h3 className="mt-4 text-xl font-black">{L(tool.name, tool.nameEn)}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[color:var(--muted)]">{L(tool.copy, tool.copyEn)}</p>
                <div className="mt-5"><ToolAddButton tool={tool.key} name={L(tool.name, tool.nameEn)} href={tool.href} colour={tool.colour} added={tools.includes(tool.key)} /></div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14 overflow-hidden rounded-3xl border-2 border-[color:var(--border)] bg-[color:var(--surface)]" aria-labelledby="books-title">
        <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow flex items-center gap-2"><BookOpen size={14} aria-hidden="true" /> {L("Yardımcı kitaplar", "Helpful books")}</p>
            <h2 id="books-title" className="mt-1 text-2xl font-black sm:text-3xl">{L("Netfener kitapları: tek tek ya da set halinde", "Netfener books: one by one or as a set")}</h2>
            <p className="mt-2 max-w-2xl text-[color:var(--muted)]">{L("Her kitap dijital okuma ve yazdırmaya hazır PDF olarak gelir; fiyat ikisinde de aynı. Kitapların menünde “Kitaplarım” altında açılır.", "Every book comes as a digital edition and a print-ready PDF, at the same price. Your books open from “My books” in your menu.")}</p>
            <Link href="/kaynaklar/e-kitaplar" className="primary-button mt-5">{L("Kitaplara göz at", "Browse the books")} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="flex -space-x-8" aria-hidden="true">
            {NETFENER_EBOOKS.slice(0, 4).map((b, i) => (
              <span key={b.slug} className="relative block h-36 w-24 overflow-hidden rounded-lg border border-[color:var(--border)] shadow-lg" style={{ transform: `rotate(${(i - 1.5) * 5}deg)` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static cover thumbnails */}
                <img src={b.cover} alt="" className="h-full w-full object-cover" />
                <Lock size={14} className="absolute right-1.5 top-1.5 text-white drop-shadow" />
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
