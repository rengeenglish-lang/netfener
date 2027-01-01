import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Gamepad2, Languages, Layers, Lock, Mic } from "lucide-react";
import { PreviewButton } from "@/components/access/PreviewButton";
import { ToolAddButton } from "@/components/access/ToolAddButton";
import { ExamAddButton } from "@/components/exams/ExamAddButton";
import { ExamBand, ExamFacts, type ExamFact } from "@/components/exams/catalog/ExamFacts";
import { YokdilCard, type YokdilField } from "@/components/exams/catalog/YokdilCard";
import { ADDABLE_TOOLS, type AddableTool } from "@/lib/addable-tools";
import { EXAM_CARDS } from "@/lib/exam-picks";
import { slugForCode, type InterestCode } from "@/lib/exam-interests";
import { subsiteHref } from "@/lib/exam-subsite";
import { KIDS_HOME } from "@/lib/kids";
import { AP_HOME } from "@/lib/ap";
import { LEVELS, CAMBRIDGE_TESTS } from "@/content/cambridge-tests/registry";
import { NETFENER_EBOOKS } from "@/lib/netfener-ebooks";
import { mockCounts } from "@/lib/mock-counts";
import { db } from "@/server/db";
import { getAuthContext } from "@/server/auth/context";
import { addedToolKeys } from "@/server/services/added-tools.service";
import { getPlanAccess } from "@/server/services/plans.service";
import { examLimit, myExamKeys } from "@/server/services/exam-picks.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "İngilizce Sınavlar", "English Exams"),
    description: t(locale, "IELTS, TOEFL, PTE, YDS, YÖKDİL, Cambridge ve AP: sınavını ekle, ücretsiz önizle, kendi panelinde çalışmaya başla.", "IELTS, TOEFL, PTE, YDS, YÖKDİL, Cambridge and AP: add your exam, preview it free and start studying in your own dashboard."),
    alternates: { canonical: "/exams" },
  };
}

type Goal = "yurtdisi" | "turkiye" | "cocuk" | "ap";
const GOALS: Goal[] = ["yurtdisi", "turkiye", "cocuk", "ap"];
const isGoal = (v: string | undefined): v is Goal => GOALS.includes(v as Goal);

/** Score scales are facts about the exams themselves, not about Netfener's content. */
const SCALE: Record<string, [string, string, string]> = {
  IELTS: ["0–9", "band", "band"],
  TOEFL: ["1–6", "puan", "score"],
  PTE: ["10–90", "puan", "score"],
  YDS: ["100", "puan", "points"],
  YOKDIL: ["100", "puan", "points"],
};

export default async function ExamsIndexPage({ searchParams }: { searchParams: Promise<{ hedef?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const hedef = (await searchParams).hedef;
  const goal = isGoal(hedef) ? hedef : null;
  const user = await getAuthContext();
  const apHref = user && user.role !== "STUDENT" ? "/admin/ap" : AP_HOME;
  const [mine, limit, access, tools, examTypes, apSubjects] = await Promise.all([
    user ? myExamKeys(user.id) : Promise.resolve([] as string[]),
    user ? examLimit(user) : Promise.resolve(1),
    getPlanAccess(user),
    user ? addedToolKeys(user.id) : Promise.resolve([]),
    db.examType.findMany({ where: { active: true }, select: { code: true, _count: { select: { topics: true } } } }).catch(() => []),
    db.apSubject.count({ where: { isActive: true } }).catch(() => 0),
  ]);
  const hasPlan = access.can("KONU_ANLATIMI");
  const mocks = mockCounts();
  const topicCount = (code: string) => examTypes.find((e) => e.code === code)?._count.topics ?? 0;
  const mockCount: Record<string, number> = {
    IELTS: mocks.ielts.academic + mocks.ielts.general,
    TOEFL: mocks.toefl,
    YDS: mocks.yds,
    YOKDIL_SOSYAL: mocks.yokdil.sosyal,
    YOKDIL_SAGLIK: mocks.yokdil.saglik,
    YOKDIL_FEN: mocks.yokdil.fen,
  };
  /** Only real numbers: a fact with nothing behind it is left off the card. */
  const factsFor = (code: string): ExamFact[] => {
    const scale = SCALE[code.startsWith("YOKDIL") ? "YOKDIL" : code];
    return [
      topicCount(code) ? { value: String(topicCount(code)), label: L("konu", "topics") } : null,
      mockCount[code] ? { value: String(mockCount[code]), label: L("deneme", "mocks") } : null,
      scale ? { value: scale[0], label: L(scale[1], scale[2]) } : null,
    ].filter((f): f is ExamFact => f !== null);
  };
  const card = (key: string) => EXAM_CARDS.find((c) => c.key === key)!;
  const tagFor = (added: boolean) => (added ? L("Eklendi ✓", "Added ✓") : hasPlan ? L("Planında", "In your plan") : L("Ücretsiz önizleme", "Free preview"));
  const show = (g: Goal) => !goal || goal === g;
  const TOOL_ICONS: Record<AddableTool["icon"], typeof Mic> = { practice: Mic, cards: Layers, games: Gamepad2, dictionary: Languages };

  const examCard = (key: "IELTS" | "TOEFL" | "PTE" | "YDS", sub: string) => {
    const c = card(key);
    const added = mine.includes(key);
    const slug = slugForCode(key as InterestCode);
    return (
      <article key={key} className="flex flex-col overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-[0_10px_30px_rgb(var(--shadow-rgb)/.06)]">
        <ExamBand name={key === "PTE" ? "PTE" : c.name} sub={sub} colour={c.colour} tag={tagFor(added)} />
        <div className="flex flex-1 flex-col p-5">
          <p className="text-sm leading-6 text-[color:var(--muted)]">{L(c.copy, c.copyEn)}</p>
          <ExamFacts facts={factsFor(key)} />
          <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-auto sm:pt-5">
            <ExamAddButton code={key} name={L(c.name, c.nameEn)} colour={c.colour} added={added} dashboardHref={subsiteHref(slug)} />
            {hasPlan || added ? null : <PreviewButton name={L(`${c.name} önizlemesi`, `${c.nameEn} preview`)} previewHref={`/konu-anlatim?exam=${slug}`} signedIn={Boolean(user)} itemWord={["konu", "topics"]} />}
          </div>
        </div>
      </article>
    );
  };

  const yokdilFields: YokdilField[] = (["YOKDIL_SOSYAL", "YOKDIL_SAGLIK", "YOKDIL_FEN"] as const).map((code) => {
    const c = card(code);
    return { code, slug: slugForCode(code), label: c.name.replace(/^YÖKDİL\s*/, ""), labelEn: c.nameEn.replace(/^YÖKDİL\s*/, ""), colour: c.colour, added: mine.includes(code), facts: factsFor(code) };
  });
  const esol = card("ESOL");
  const esolAdded = mine.includes("ESOL");
  const cambridgeTests = CAMBRIDGE_TESTS.length;

  const tabs: { goal: Goal | null; label: string; hint?: string }[] = [
    { goal: null, label: L("Tümü", "All") },
    { goal: "yurtdisi", label: L("Yurt dışı", "Abroad"), hint: "IELTS · TOEFL · PTE" },
    { goal: "turkiye", label: L("Türkiye", "Turkey"), hint: "YDS · YÖKDİL" },
    { goal: "cocuk", label: L("Çocuklar", "Children"), hint: "Cambridge" },
    { goal: "ap", label: "AP" },
  ];
  const finder: { goal: Goal; icon: string; label: string }[] = [
    { goal: "yurtdisi", icon: "✈️", label: L("Yurt dışında okumak / çalışmak", "Study or work abroad") },
    { goal: "turkiye", icon: "🎓", label: L("Türkiye’de akademik kariyer", "Academic career in Turkey") },
    { goal: "cocuk", icon: "🧒", label: L("Çocuğum için (Cambridge)", "For my child (Cambridge)") },
    { goal: "ap", icon: "🇺🇸", label: L("ABD üniversite başvurusu (AP)", "US university application (AP)") },
  ];
  const sectionTitle = (title: string, copy: string) => (
    <div className="mb-3 mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 className="text-xl font-black">{title}</h2>
      <p className="text-sm text-[color:var(--muted)]">{copy}</p>
    </div>
  );

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[28px] bg-gradient-to-br from-[#0f2a6b] to-[#1e4fb8] p-7 text-white sm:p-9">
          <p className="text-[11px] font-black uppercase tracking-[.16em] opacity-75">{L("Sınavlar", "Exams")}</p>
          <h1 className="mt-2 text-3xl font-black leading-tight tracking-[-.02em] sm:text-4xl">{L("Hangi sınava hazırlanıyorsun?", "Which exam are you preparing for?")}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-7 opacity-90">
            {locale === "en"
              ? <>Add your exam and your dashboard opens for it straight away. Every exam has a free preview; an access code opens everything. {limit > 1 ? "With Gold you can add more than one exam." : "Without Gold you add one exam; with Gold, more than one."}</>
              : <>Sınavını <b>Ekle</b>, panelin o sınav için hemen açılsın. Her sınavın ücretsiz önizlemesi var; erişim kodun varsa hepsi açılır. {limit > 1 ? "Gold ile birden fazla sınav ekleyebilirsin." : "Gold olmadan bir sınav eklenir; Gold ile birden fazla."}</>}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2 text-[13px] font-bold">
            {[L("Her sınav ücretsiz önizleme", "Free preview for every exam"), L("Konu anlatımı + deneme + pratik", "Lessons + mocks + practice"), L("Erişim kodu ile tam erişim", "Full access with an access code")].map((p) => (
              <li key={p} className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5"><Check size={14} aria-hidden="true" /> {p}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="finder-title" className="flex flex-col rounded-[28px] border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-6">
          <h2 id="finder-title" className="text-xl font-black">{L("Emin değil misin? 20 saniyede bulalım", "Not sure? Let’s find it in 20 seconds")}</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Neden İngilizce sınavına giriyorsun?", "Why are you taking an English exam?")}</p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {finder.map((f) => (
              <Link key={f.goal} href={`/exams?hedef=${f.goal}#sinavlar`} aria-current={goal === f.goal ? "true" : undefined} className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-sm font-bold transition hover:border-[color:var(--accent)] ${goal === f.goal ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)]" : "border-[color:var(--border)]"}`}>
                <span aria-hidden="true" className="text-xl">{f.icon}</span> {f.label}
              </Link>
            ))}
          </div>
          <Link href="/seviye-testi" className="mt-auto pt-4 text-sm font-black text-[color:var(--accent-strong)]">{L("Ya da ücretsiz seviye testini çöz, sonucuna göre karar ver →", "Or take the free level test and decide from your result →")}</Link>
        </section>
      </div>

      <nav id="sinavlar" aria-label={L("Sınavları süz", "Filter exams")} className="mt-8 flex scroll-mt-24 flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const on = goal === tab.goal;
          return (
            <Link key={tab.label} href={tab.goal ? `/exams?hedef=${tab.goal}#sinavlar` : "/exams#sinavlar"} aria-current={on ? "page" : undefined} className={`rounded-full border-2 px-4 py-2 text-sm font-black transition ${on ? "border-[color:var(--foreground)] bg-[color:var(--foreground)] text-[color:var(--surface)]" : "border-[color:var(--border)] bg-[color:var(--surface)] hover:border-[color:var(--accent)]"}`}>
              {tab.label}{tab.hint ? <span className="ml-1.5 text-xs font-bold opacity-60">{tab.hint}</span> : null}
            </Link>
          );
        })}
      </nav>

      {show("yurtdisi") ? (
        <section aria-label={L("Yurt dışı sınavları", "Exams for abroad")}>
          {sectionTitle(L("Yurt dışı için", "For going abroad"), L("Üniversite başvurusu, vize ve iş", "University applications, visas and work"))}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {examCard("IELTS", "Academic · General")}
            {examCard("TOEFL", L("iBT · güncel format", "iBT · current format"))}
            {examCard("PTE", "Academic")}
          </div>
        </section>
      ) : null}

      {show("turkiye") ? (
        <section aria-label={L("Türkiye sınavları", "Exams in Turkey")}>
          {sectionTitle(L("Türkiye için", "For Turkey"), L("ÖSYM sınavları: akademik kadro, doçentlik, lisansüstü", "ÖSYM exams: academic posts, associate professorship, graduate study"))}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {examCard("YDS", "ÖSYM · e-YDS")}
            <YokdilCard fields={yokdilFields} hasPlan={hasPlan} signedIn={Boolean(user)} />
          </div>
        </section>
      ) : null}

      {show("cocuk") || show("ap") ? (
        <section aria-label={L("Çocuklar ve lise", "Children and high school")}>
          {sectionTitle(goal === "ap" ? "AP" : goal === "cocuk" ? L("Çocuklar için", "For children") : L("Çocuklar ve lise", "Children and high school"), goal === "ap" ? "College Board AP" : goal === "cocuk" ? "Cambridge English" : L("Cambridge English ve College Board AP", "Cambridge English and College Board AP"))}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {show("cocuk") ? (
              <article className="flex flex-col overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-[0_10px_30px_rgb(var(--shadow-rgb)/.06)]">
                <ExamBand name="Cambridge" sub="Starters → B1 Preliminary" colour={esol.colour} tag={tagFor(esolAdded)} />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-6 text-[color:var(--muted)]">{L(`${LEVELS.length} seviye, oyunlu çocuk paneli ve gerçek formatta ${cambridgeTests} deneme.`, `${LEVELS.length} levels, a playful kids' panel and ${cambridgeTests} mocks in the real format.`)}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {LEVELS.map((lv) => <li key={lv.id}><Link href={`/esol/${lv.id}`} className="inline-block rounded-full border-2 border-[color:var(--border)] px-3 py-1 text-xs font-black hover:border-[color:var(--accent)]">{lv.name.replace(/ \(.*\)$/, "")}</Link></li>)}
                  </ul>
                  <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-auto sm:pt-5">
                    <Link href={esolAdded ? KIDS_HOME : "/esol"} className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: esol.colour }}>{esolAdded ? L("Çocuk alanını aç", "Open the kids' area") : L("Seviye seç", "Choose a level")} <ArrowRight size={16} aria-hidden="true" /></Link>
                    {hasPlan || esolAdded ? null : <PreviewButton name={L("Cambridge önizlemesi", "Cambridge preview")} previewHref="/esol" signedIn={Boolean(user)} itemWord={["test", "tests"]} />}
                  </div>
                </div>
              </article>
            ) : null}
            {show("ap") ? (
              <article className="flex flex-col overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-[0_10px_30px_rgb(var(--shadow-rgb)/.06)]">
                <ExamBand name="AP" sub="College Board" colour="#334155" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-6 text-[color:var(--muted)]">{L("Tüm AP dersleri: süreli denemeler, öğretmen değerlendirmesi ve puan raporu. Netfener planı gerekmez.", "Every AP subject: timed mocks, teacher marking and score reports. No Netfener plan needed.")}</p>
                  <ExamFacts facts={[...(apSubjects ? [{ value: String(apSubjects), label: L("ders", "subjects") }] : []), { value: "1–5", label: L("puan", "score") }]} />
                  <div className="mt-5 sm:mt-auto sm:pt-5">
                    <Link href={apHref} className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-5 py-2.5 text-sm font-black text-white">{L("AP sınavlarını gör", "See the AP exams")} <ArrowRight size={16} aria-hidden="true" /></Link>
                  </div>
                </div>
              </article>
            ) : null}
            <article className="flex flex-col justify-center gap-2 rounded-3xl border-2 border-dashed border-[color:var(--accent)]/50 bg-gradient-to-br from-[color:var(--accent-soft)] to-[color:var(--surface)] p-6">
              <h3 className="text-lg font-black">{L("Önce seviyeni öğren", "Find your level first")}</h3>
              <p className="text-sm leading-6 text-[color:var(--muted)]">{L("Üye olmadan 10 dakikalık ücretsiz seviye testi; istersen sonuç e-postana gelsin.", "A free 10-minute level test without signing up; have the result emailed to you if you like.")}</p>
              <Link href="/seviye-testi" className="primary-button mt-2 w-fit">{L("Seviye testine başla", "Start the level test")} <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
          </div>
        </section>
      ) : null}

      <section id="araclar" className="scroll-mt-24" aria-labelledby="tools-title">
        <div className="mb-3 mt-12 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="tools-title" className="text-xl font-black">{L("Ücretsiz araçlar", "Free tools")}</h2>
          <p className="text-sm text-[color:var(--muted)]">{L("Menüne ekle, istediğin zaman çıkar", "Add to your menu, remove any time")}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ADDABLE_TOOLS.map((tool) => {
            const Icon = TOOL_ICONS[tool.icon];
            return (
              <li key={tool.key} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3.5">
                <Link href={tool.href} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: tool.colour }}><Icon size={20} aria-hidden="true" /></span>
                  <span className="min-w-0"><span className="block truncate font-black">{L(tool.name, tool.nameEn)}</span><span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{L("Ücretsiz", "Free")}</span></span>
                </Link>
                <ToolAddButton tool={tool.key} name={L(tool.name, tool.nameEn)} href={tool.href} colour={tool.colour} added={tools.includes(tool.key)} compact />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-12 overflow-hidden rounded-3xl border-2 border-[color:var(--border)] bg-[color:var(--surface)]" aria-labelledby="books-title">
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
