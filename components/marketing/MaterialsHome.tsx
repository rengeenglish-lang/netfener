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

/** Return to the intended activity after registration. */
function memberHref(href: string, isSignedIn: boolean) {
  return isSignedIn ? href : `/register?next=${encodeURIComponent(href)}`;
}

export type HomeFreeList = { slug: string; title: string; exam: string; description: string; words: number };

export function MaterialsHome({ reviews = [], isSignedIn = false, stats, freeLists = [] }: { reviews?: PublicReview[]; isSignedIn?: boolean; stats?: HomeStatsInput; freeLists?: HomeFreeList[] }) {
  const levelTestHref = memberHref("/seviye-tespit", isSignedIn);
  return <main id="main-content" className={styles.home}>

    <HomeHero levelTestHref={levelTestHref} />

    <div className={styles.trust} aria-label="Başlamadan önce">
      <div className={styles.trustInner}>
        <span className={styles.trustItem}><BookOpen size={18} aria-hidden="true" />Her sınavda ilk konu ücretsiz</span>
        <Link href="/kaynaklar/e-kitaplar" className={styles.trustItem}><FileText size={18} aria-hidden="true" />Kitapları satın almadan inceleyin</Link>
        <Link href="/kocluk" className={styles.trustItem}><Users size={18} aria-hidden="true" />Ücretsiz öğrenci koçluğu</Link>
      </div>
    </div>

    {stats ? <HomeStats stats={stats} /> : null}

    <section id="sinavini-sec" className={`${styles.section} scroll-mt-24`} aria-labelledby="exam-choice-title">
      <p className={styles.eyebrow}>Beş sınav · tek platform</p>
      <h2 id="exam-choice-title" className={styles.heading}>Hazırlık yolunu <span className={styles.accent}>sınavına göre</span> seç.</h2>
      <p className={styles.copy}>Konu anlatımları, sınav pratiği ve kaynaklar. İhtiyacın olan her şeye kendi sınav alanından ulaş.</p>
      <div className={styles.examGrid}>
        {PLATFORM_EXAMS.map(({ slug, name, description, icon: Icon }) => <Link key={slug} href={`/exams/${slug}`} className={styles.examCard}>
          <span className={styles.examIcon}><Icon size={22} aria-hidden="true" /></span>
          <h3>{name}</h3><p>{description}</p>
          <span className={styles.examLink}>Sınavı keşfet <ArrowRight size={15} aria-hidden="true" /></span>
        </Link>)}
      </div>
    </section>

    <section className={styles.tinted} aria-labelledby="practice-title">
      <div className={`${styles.section} ${styles.practice}`}>
        <div>
          <p className={styles.eyebrow}>Önce deneyimle</p>
          <h2 id="practice-title" className={styles.heading}>Sınav ekranını gör.<br />Gerçek <span className={styles.accent}>denemeyle</span> çalış.</h2>
          <p className={styles.copy}>Her sınavın deneme ekranı, gerçek sınavın düzenini izler: süre, soru gezintisi ve cevap kâğıdı. Her sınav için kaç tam deneme olduğunu da buradan gör.</p>
          <ol className={styles.steps}>
            <li className={styles.step}><span>1</span><div><h3>Konuyu öğren</h3><p>Her sınavın ilk konu anlatımı ücretsiz.</p></div></li>
            <li className={styles.step}><span>2</span><div><h3>Pratikle pekiştir</h3><p>Sorulara ve Speaking simülasyonlarına ücretsiz üyelikle eriş.</p></div></li>
            <li className={styles.step}><span>3</span><div><h3>Çalışmanı planla</h3><p>Koçluk, grup dersleri ve kaynaklarla hazırlığını destekle.</p></div></li>
          </ol>
          <div className={styles.actions}>
            <Link href="/konu-anlatim" className="primary-button">İlk konuyu incele <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href={memberHref("/dashboard/speaking-practice", isSignedIn)} className="secondary-button">Speaking pratiği</Link>
          </div>
        </div>
        <ExamMockShowcase counts={mockCounts()} />
      </div>
    </section>

    {freeLists.length ? <section className={styles.section} aria-labelledby="free-resources-title">
      <div className={styles.sectionHeader}>
        <div><p className={styles.eyebrow}>Ücretsiz kaynaklar</p><h2 id="free-resources-title" className={styles.heading}>Üye ol, <span className={styles.accent}>ücretsiz</span> çalış.</h2><p className={styles.copy}>Türkçe anlamları ve örnek cümleleriyle hazırlanmış kelime listeleri. Ücretsiz bir hesapla hepsine eriş, yazdır ve çalış.</p></div>
        <Link href={memberHref("/tools/free-resources", isSignedIn)} className="secondary-button">{isSignedIn ? "Tüm ücretsiz kaynaklar" : "Üye ol ve eriş"} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.grid}>{freeLists.map((list) => (
        <Link key={list.slug} href={memberHref(`/kaynaklar/ucretsiz/${list.slug}`, isSignedIn)} className="panel flex flex-col gap-2 transition hover:-translate-y-1 hover:border-[color:var(--brand)]">
          <span className="eyebrow flex items-center gap-2"><FileText size={14} aria-hidden="true" /> {list.exam} · {list.words} kelime</span>
          <h3 className="text-lg font-black text-[color:var(--foreground)]">{list.title}</h3>
          <p className="text-sm leading-6 text-[color:var(--muted)]">{list.description}</p>
          <span className="mt-auto pt-2 text-sm font-bold text-[color:var(--brand)]">{isSignedIn ? "Listeyi aç →" : "Ücretsiz üye ol →"}</span>
        </Link>
      ))}</div>
    </section> : null}

    <AvailabilityHome />
    <WhyNetfener levelTestHref={levelTestHref} memberHref={(href) => memberHref(href, isSignedIn)} />



    <SiteReviewsSection reviews={reviews} className="py-16" />

    <HomeFaq />

    <section className={styles.section} aria-labelledby="next-step-title">
      <div className={styles.closing}>
        <div><p className={styles.eyebrow}>Sıradaki adım senin</p><h2 id="next-step-title" className={styles.heading}>Hazırlığa <span className={styles.accent}>nereden başlayacağını</span> öğren.</h2><p className={styles.copy}>Seviyeni gör, hedeflerine uygun çalışma yolunu seç.</p></div>
        <div className={styles.actions}><Link href={levelTestHref} className="primary-button">Ücretsiz seviye tespiti <ArrowRight size={16} aria-hidden="true" /></Link><Link href="/planlar" className="secondary-button">Planları incele</Link></div>
      </div>
    </section>
  </main>;
}
