import Link from "next/link";
import { Anton } from "next/font/google";
import { GraduationCap, Headphones, Zap } from "lucide-react";
import { EXAM_META } from "@/lib/exam-types";
import styles from "./HomeHero.module.css";
import { t, type Locale } from "@/lib/i18n";

/** The same colours the exams have everywhere else on the site. */
const g = (code: keyof typeof EXAM_META) => `linear-gradient(150deg, ${EXAM_META[code].from}, ${EXAM_META[code].to})`;

const display = Anton({ weight: "400", subsets: ["latin", "latin-ext"], display: "swap" });

/** The exams as a fan of cards, the way a wallet shows its cards. */
const CARDS = [
  { name: "IELTS", note: "Academic · General", bg: g("IELTS"), x: 6, y: 0, r: -16 },
  { name: "TOEFL", note: "iBT", bg: g("TOEFL"), x: 20, y: 6, r: -9 },
  { name: "YDS", note: "ÖSYM", bg: g("YDS"), x: 34, y: 12, r: -3 },
  { name: "PTE", note: "Pearson", bg: "linear-gradient(150deg, #c2367a, #7a1d4c)", x: 48, y: 18, r: 3 },
  { name: "YÖKDİL", note: "Fen · Sağlık · Sosyal", bg: g("YOKDIL_FEN"), x: 30, y: 40, r: 5 },
  { name: "AP", note: "College Board", bg: "linear-gradient(150deg, #334155, #0f172a)", x: 46, y: 44, r: 10 },
  { name: "ESOL", note: "Cambridge", bg: g("ESOL"), x: 60, y: 50, r: 15 },
];

function ExamCard({ c, style }: { c: (typeof CARDS)[number]; style?: React.CSSProperties }) {
  return (
    <div className={styles.card} style={{ background: c.bg, color: "#fff", ...style }}>
      <b>{c.name}</b>
      <em>{c.name}</em>
      <small>{c.note}</small>
    </div>
  );
}

/**
 * Homepage hero: a huge condensed headline with the exams fanned out like cards, a toggle and
 * glossy tiles around it. The pieces are decorative and drawn in CSS.
 */
export function HomeHero({ levelTestHref, locale = "tr" }: { levelTestHref: string; locale?: Locale }) {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.deco} aria-hidden="true">
        <div className={styles.fan}>
          <div className={styles.slot} />
          {CARDS.map((c, i) => (
            <div key={c.name} className={i % 2 ? styles.float2 : styles.float} style={{ position: "absolute", left: `${c.x}%`, top: `${c.y}%`, transform: `rotate(${c.r}deg)`, ["--r" as string]: `${c.r}deg` }}>
              <ExamCard c={c} style={{ position: "relative" }} />
            </div>
          ))}
          <svg className={styles.cursor} viewBox="0 0 40 48" fill="none">
            <path d="M4 3l30 21-14 2 8 16-6 3-8-16-10 9z" fill="#1d1d1d" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`${styles.toggle} ${styles.float2}`}><span /></div>
        <div className={styles.tiles}>
          <div className={`${styles.tile} ${styles.float}`} style={{ left: "0%", top: "6%", background: "linear-gradient(150deg, var(--fill), var(--fill-strong))", transform: "rotate(-8deg)", ["--r" as string]: "-8deg" }}>
            <Zap fill="#fff" color="#fff" />
          </div>
          <div className={`${styles.tile} ${styles.float2}`} style={{ left: "34%", top: "22%", background: "linear-gradient(150deg, var(--surface, #fff), var(--brand-soft))", transform: "rotate(4deg)", ["--r" as string]: "4deg" }}>
            <Headphones color="var(--hot)" strokeWidth={2.2} />
          </div>
          <div className={`${styles.tile} ${styles.float}`} style={{ left: "62%", top: "40%", background: "linear-gradient(150deg, var(--accent), var(--accent-strong))", transform: "rotate(10deg)", ["--r" as string]: "10deg" }}>
            <GraduationCap color="#fff" strokeWidth={2.2} />
          </div>
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.mobileFan} aria-hidden="true">
          {CARDS.slice(0, 5).map((c, i) => (
            <ExamCard key={c.name} c={c} style={{ position: "absolute", left: `calc(50% - 42px + ${(i - 2) * 46}px)`, top: `${Math.abs(i - 2) * 8}px`, transform: `rotate(${(i - 2) * 8}deg)` }} />
          ))}
        </div>
        <h1 id="home-title" className={`${styles.title} ${display.className}`}>
          <span className={styles.line}>{t(locale, "Sınava hazırlık", "Exam prep")}</span>
          <span className={`${styles.line} ${styles.l2}`}>{t(locale, "hiç bu kadar", "has never been")}</span>
          <span className={`${styles.line} ${styles.hot}`}>{t(locale, "kolay olmadı", "this easy")}</span>
        </h1>
        <p className={styles.copy}>{t(locale, "IELTS, TOEFL, YDS, YÖKDİL, PTE, Cambridge (ESOL) ve AP için konu anlatımları, deneme sınavları, canlı grup dersleri ve çalışma materyalleri: ilk dersten sınav gününe kadar tek platformda.", "Lessons, mock exams, live group lessons and study materials for IELTS, TOEFL, YDS, YÖKDİL, PTE, Cambridge (ESOL) and AP: from the first lesson to exam day, on one platform.")}</p>
        <div className={styles.actions}>
          <Link href="#sinavini-sec" className={styles.cta}>{t(locale, "Sınavını seç", "Choose your exam")}</Link>
          <Link href={levelTestHref} className={styles.secondary}>{t(locale, "Ücretsiz seviye testi", "Free level test")} <small>{t(locale, "· üyelik gerekmez", "· no sign-up")}</small></Link>
          <p className={styles.note}>{t(locale, "10–20 dakika · sonucu hemen gör, istersen e-postana gönder", "10–20 minutes · see your result at once, or have it emailed to you")}</p>
        </div>
      </div>
    </section>
  );
}
