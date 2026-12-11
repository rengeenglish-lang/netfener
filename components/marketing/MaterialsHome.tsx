import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Users } from "lucide-react";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { ExamMockShowcase } from "./ExamMockShowcase";
import { mockCounts } from "@/lib/mock-counts";
import { HomeFaq } from "@/components/marketing/HomeFaq";
import { SiteReviewsSection } from "@/components/site-reviews/SiteReviewsSection";
import type { PublicReview } from "@/components/site-reviews/SiteReviewCard";
import { HomeStats } from "./HomeStats";
import { WhyNetfener } from "./WhyNetfener";
import type { HomeStatsInput } from "@/lib/home-stats";
import { AvailabilityHome } from "@/components/availability/AvailabilityHome";
import styles from "./MaterialsHome.module.css";
import { HomeHero } from "./HomeHero";
import { t, type Locale } from "@/lib/i18n";

/** Return to the intended activity after registration. */
function memberHref(href: string, isSignedIn: boolean) {
  return isSignedIn ? href : `/register?next=${encodeURIComponent(href)}`;
}

export type HomeFreeList = { slug: string; title: string; exam: string; description: string; words: number };

export function MaterialsHome({ reviews = [], isSignedIn = false, stats, freeLists = [], locale = "tr" }: { reviews?: PublicReview[]; isSignedIn?: boolean; stats?: HomeStatsInput; freeLists?: HomeFreeList[]; locale?: Locale }) {
  const levelTestHref = memberHref("/seviye-tespit", isSignedIn);
  const L = (tr: string, en: string) => t(locale, tr, en);
  const en = locale === "en";
  return <main id="main-content" className={styles.home}>

    <HomeHero levelTestHref={levelTestHref} locale={locale} />

    <div className={styles.trust} aria-label={L("Başlamadan önce", "Before you start")}>
      <div className={styles.trustInner}>
        <span className={styles.trustItem}><BookOpen size={18} aria-hidden="true" />{L("Her sınavda ilk konu ücretsiz", "First lesson free in every exam")}</span>
        <Link href="/kaynaklar/e-kitaplar" className={styles.trustItem}><FileText size={18} aria-hidden="true" />{L("Kitapları satın almadan inceleyin", "Preview books before you buy")}</Link>
        <Link href="/kocluk" className={styles.trustItem}><Users size={18} aria-hidden="true" />{L("Ücretsiz öğrenci koçluğu", "Free student coaching")}</Link>
      </div>
    </div>

    {stats ? <HomeStats stats={stats} locale={locale} /> : null}

    <section id="sinavini-sec" className={`${styles.section} scroll-mt-24`} aria-labelledby="exam-choice-title">
      <p className={styles.eyebrow}>{L("Beş sınav · tek platform", "Five exams · one platform")}</p>
      <h2 id="exam-choice-title" className={styles.heading}>{en ? <>Choose your path <span className={styles.accent}>by your exam</span>.</> : <>Hazırlık yolunu <span className={styles.accent}>sınavına göre</span> seç.</>}</h2>
      <p className={styles.copy}>{L("Konu anlatımları, sınav pratiği ve kaynaklar. İhtiyacın olan her şeye kendi sınav alanından ulaş.", "Lessons, exam practice and resources. Reach everything you need from your exam’s own area.")}</p>
      <div className={styles.examGrid}>
        {PLATFORM_EXAMS.map(({ slug, name, description, descriptionEn, icon: Icon }) => <Link key={slug} href={`/exams/${slug}`} className={styles.examCard}>
          <span className={styles.examIcon}><Icon size={22} aria-hidden="true" /></span>
          <h3>{name}</h3><p>{L(description, descriptionEn)}</p>
          <span className={styles.examLink}>{L("Sınavı keşfet", "Explore the exam")} <ArrowRight size={15} aria-hidden="true" /></span>
        </Link>)}
      </div>
    </section>

    <section className={styles.tinted} aria-labelledby="practice-title">
      <div className={`${styles.section} ${styles.practice}`}>
        <div>
          <p className={styles.eyebrow}>{L("Önce deneyimle", "Try it first")}</p>
          <h2 id="practice-title" className={styles.heading}>{en ? <>See the exam screen.<br />Study with <span className={styles.accent}>real mocks</span>.</> : <>Sınav ekranını gör.<br />Gerçek <span className={styles.accent}>denemeyle</span> çalış.</>}</h2>
          <p className={styles.copy}>{L("Her sınavın deneme ekranı, gerçek sınavın düzenini izler: süre, soru gezintisi ve cevap kâğıdı. Her sınav için kaç tam deneme olduğunu da buradan gör.", "Each exam’s mock screen follows the real exam’s layout: timer, question navigation and answer sheet. See here how many full mocks each exam has.")}</p>
          <ol className={styles.steps}>
            <li className={styles.step}><span>1</span><div><h3>{L("Konuyu öğren", "Learn the topic")}</h3><p>{L("Her sınavın ilk konu anlatımı ücretsiz.", "The first lesson of every exam is free.")}</p></div></li>
            <li className={styles.step}><span>2</span><div><h3>{L("Pratikle pekiştir", "Practise to reinforce")}</h3><p>{L("Sorulara ve Speaking simülasyonlarına ücretsiz üyelikle eriş.", "Reach questions and Speaking simulations with free membership.")}</p></div></li>
            <li className={styles.step}><span>3</span><div><h3>{L("Çalışmanı planla", "Plan your study")}</h3><p>{L("Koçluk, grup dersleri ve kaynaklarla hazırlığını destekle.", "Support your preparation with coaching, group lessons and resources.")}</p></div></li>
          </ol>
          <div className={styles.actions}>
            <Link href="/konu-anlatim" className="primary-button">{L("İlk konuyu incele", "See the first lesson")} <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href={memberHref("/dashboard/speaking-practice", isSignedIn)} className="secondary-button">{L("Speaking pratiği", "Speaking practice")}</Link>
          </div>
        </div>
        <ExamMockShowcase counts={mockCounts()} />
      </div>
    </section>

    {freeLists.length ? <section className={styles.section} aria-labelledby="free-resources-title">
      <div className={styles.sectionHeader}>
        <div><p className={styles.eyebrow}>{L("Ücretsiz kaynaklar", "Free resources")}</p><h2 id="free-resources-title" className={styles.heading}>{en ? <>Sign up and study <span className={styles.accent}>for free</span>.</> : <>Üye ol, <span className={styles.accent}>ücretsiz</span> çalış.</>}</h2><p className={styles.copy}>{L("Türkçe anlamları ve örnek cümleleriyle hazırlanmış kelime listeleri. Ücretsiz bir hesapla hepsine eriş, yazdır ve çalış.", "Word lists with Turkish meanings and example sentences. Reach them all with a free account, print them and study.")}</p></div>
        <Link href={memberHref("/tools/free-resources", isSignedIn)} className="secondary-button">{isSignedIn ? L("Tüm ücretsiz kaynaklar", "All free resources") : L("Üye ol ve eriş", "Sign up for access")} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.grid}>{freeLists.map((list) => (
        <Link key={list.slug} href={memberHref(`/kaynaklar/ucretsiz/${list.slug}`, isSignedIn)} className="panel flex flex-col gap-2 transition hover:-translate-y-1 hover:border-[color:var(--brand)]">
          <span className="eyebrow flex items-center gap-2"><FileText size={14} aria-hidden="true" /> {list.exam} · {list.words} {L("kelime", "words")}</span>
          <h3 className="text-lg font-black text-[color:var(--foreground)]">{list.title}</h3>
          <p className="text-sm leading-6 text-[color:var(--muted)]">{list.description}</p>
          <span className="mt-auto pt-2 text-sm font-bold text-[color:var(--brand)]">{isSignedIn ? L("Listeyi aç →", "Open the list →") : L("Ücretsiz üye ol →", "Sign up free →")}</span>
        </Link>
      ))}</div>
    </section> : null}

    <AvailabilityHome />
    <WhyNetfener levelTestHref={levelTestHref} memberHref={(href) => memberHref(href, isSignedIn)} locale={locale} />



    <SiteReviewsSection reviews={reviews} className="py-16" locale={locale} />

    <HomeFaq locale={locale} />

    <section className={styles.section} aria-labelledby="next-step-title">
      <div className={styles.closing}>
        <div><p className={styles.eyebrow}>{L("Sıradaki adım senin", "Your next step")}</p><h2 id="next-step-title" className={styles.heading}>{en ? <>Find out <span className={styles.accent}>where to start</span> your preparation.</> : <>Hazırlığa <span className={styles.accent}>nereden başlayacağını</span> öğren.</>}</h2><p className={styles.copy}>{L("Seviyeni gör, hedeflerine uygun çalışma yolunu seç.", "See your level and choose the study path that fits your goals.")}</p></div>
        <div className={styles.actions}><Link href={levelTestHref} className="primary-button">{L("Ücretsiz seviye tespiti", "Free level test")} <ArrowRight size={16} aria-hidden="true" /></Link><Link href="/planlar" className="secondary-button">{L("Planları incele", "See the plans")}</Link></div>
      </div>
    </section>
  </main>;
}
