import Link from "next/link";
import { ArrowRight, BookOpen, Compass, LineChart, Library, Play, Users, type LucideIcon } from "lucide-react";
import styles from "./MaterialsHome.module.css";
import { t, type Locale } from "@/lib/i18n";

type Feature = { icon: LucideIcon; title: string; copy: string; href: string; cta: string };

/** Every card describes an existing feature and links to its real page. */
export function WhyNetfener({ levelTestHref, memberHref, locale = "tr" }: { levelTestHref: string; memberHref: (href: string) => string; locale?: Locale }) {
  const L = (tr: string, en: string) => t(locale, tr, en);
  const features: Feature[] = [
    { icon: BookOpen, title: L("Konu anlatımları", "Lessons"), copy: L("Her sınavın ilk konusu ücretsiz. Konuları kendi hızında öğren.", "The first lesson of every exam is free. Learn at your own pace."), href: "/konu-anlatim", cta: L("Konulara bak", "See the lessons") },
    { icon: Compass, title: L("Seviye tespiti", "Level test"), copy: L("Eksiklerini gör, hedefine uygun çalışma yolunu seç.", "See your gaps and choose the study path that fits your goal."), href: levelTestHref, cta: L("Seviyeni öğren", "Find your level") },
    { icon: Play, title: L("Pratik ve deneme", "Practice and mocks"), copy: L("Soru tiplerini tanı, süreli görevlerle gerçek sınava hazırlan.", "Get to know the question types and prepare for the real exam with timed tasks."), href: memberHref("/dashboard/mock-exam"), cta: L("Pratiğe başla", "Start practising") },
    { icon: Library, title: L("Kelime Motoru", "Vocabulary Engine"), copy: L("Seviyene göre kelime setleri, kartlar ve kendi notların.", "Word sets for your level, flashcards and your own notes."), href: memberHref("/dashboard/kelime-motoru"), cta: L("Kelimelere başla", "Start with words") },
    { icon: Users, title: L("Canlı grup dersleri", "Live group lessons"), copy: L("Sınavına özel küçük gruplarda programlı ve canlı ilerle.", "Progress live, on a schedule, in small groups for your exam."), href: "/group-lessons", cta: L("Programları gör", "See the schedules") },
    { icon: LineChart, title: L("İlerleme ve koçluk", "Progress and coaching"), copy: L("İlerleme raporun ve hata defterinle neyi çalışacağını bil; öğrenci koçluğu ücretsiz.", "Know what to study with your progress report and mistake notebook; student coaching is free."), href: "/kocluk", cta: L("Koçluğu incele", "Explore coaching") },
  ];
  return (
    <section className={styles.section} aria-labelledby="why-title">
      <p className={styles.eyebrow}>{L("Neden Netfener", "Why Netfener")}</p>
      <h2 id="why-title" className={styles.heading}>{locale === "en" ? <><span className={styles.accent}>Everything</span> you need to prepare, in one place.</> : <>Hazırlığın için gereken <span className={styles.accent}>her şey</span>, tek yerde.</>}</h2>
      <p className={styles.copy}>{L("Öğren, pratik yap, canlı derse katıl ve ilerlemeni takip et.", "Learn, practise, join live lessons and track your progress.")}</p>
      <ul className={styles.why}>
        {features.map(({ icon: Icon, title, copy, href, cta }) => (
          <li key={title}>
            <Link href={href} className={styles.whyCard}>
              <span className={styles.whyIcon}><Icon size={22} aria-hidden="true" /></span>
              <span className={styles.whyTitle}>{title}</span>
              <span className={styles.whyCopy}>{copy}</span>
              <span className={styles.whyLink}>{cta} <ArrowRight size={14} aria-hidden="true" className="inline" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
