import Link from "next/link";
import { Anton } from "next/font/google";
import { GraduationCap, Headphones, Zap } from "lucide-react";
import styles from "./HomeHero.module.css";

const display = Anton({ weight: "400", subsets: ["latin", "latin-ext"], display: "swap" });

/** The exams as a fan of cards, the way a wallet shows its cards. */
const CARDS = [
  { name: "IELTS", note: "Academic · General", bg: "linear-gradient(150deg,#16c2b3,#0a7d75)", x: 6, y: 0, r: -16 },
  { name: "TOEFL", note: "iBT", bg: "linear-gradient(150deg,#f5f5f5,#d9d9d9)", ink: "#1b1b1b", x: 20, y: 6, r: -9 },
  { name: "YDS", note: "ÖSYM", bg: "linear-gradient(150deg,#2b2b2b,#101010)", x: 34, y: 12, r: -3 },
  { name: "YÖKDİL", note: "Fen · Sağlık · Sosyal", bg: "linear-gradient(150deg,#ff8a3d,#ff5b1f)", x: 30, y: 40, r: 5 },
  { name: "AP", note: "College Board", bg: "linear-gradient(150deg,#4d7cf7,#2450b8)", x: 46, y: 44, r: 10 },
  { name: "ESOL", note: "Cambridge", bg: "linear-gradient(150deg,#ffd23f,#f5a300)", ink: "#1b1b1b", x: 60, y: 50, r: 15 },
];

function ExamCard({ c, style }: { c: (typeof CARDS)[number]; style?: React.CSSProperties }) {
  return (
    <div className={styles.card} style={{ background: c.bg, color: c.ink ?? "#fff", ...style }}>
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
export function HomeHero({ levelTestHref }: { levelTestHref: string }) {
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
          <div className={`${styles.tile} ${styles.float}`} style={{ left: "0%", top: "6%", background: "linear-gradient(150deg,#2e2e2e,#121212)", transform: "rotate(-8deg)", ["--r" as string]: "-8deg" }}>
            <Zap fill="#ffcc1a" color="#ffcc1a" />
          </div>
          <div className={`${styles.tile} ${styles.float2}`} style={{ left: "34%", top: "22%", background: "linear-gradient(150deg,rgb(255 255 255 / .9),rgb(225 225 225 / .7))", transform: "rotate(4deg)", ["--r" as string]: "4deg" }}>
            <Headphones color="#ff5b1f" strokeWidth={2.2} />
          </div>
          <div className={`${styles.tile} ${styles.float}`} style={{ left: "62%", top: "40%", background: "linear-gradient(150deg,#4d7cf7,#2450b8)", transform: "rotate(10deg)", ["--r" as string]: "10deg" }}>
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
          <span className={styles.line}>Sınava hazırlık</span>
          <span className={`${styles.line} ${styles.l2}`}>hiç bu kadar</span>
          <span className={`${styles.line} ${styles.hot}`}>kolay olmadı</span>
        </h1>
        <p className={styles.copy}>IELTS, TOEFL, YDS, YÖKDİL, ESOL ve AP için konu anlatımları, deneme sınavları, canlı grup dersleri ve çalışma materyalleri: ilk dersten sınav gününe kadar tek platformda.</p>
        <div className={styles.actions}>
          <Link href="#sinavini-sec" className={styles.cta}>Sınavını seç</Link>
          <Link href={levelTestHref} className={styles.secondary}>Ücretsiz seviye tespiti</Link>
        </div>
      </div>
    </section>
  );
}
