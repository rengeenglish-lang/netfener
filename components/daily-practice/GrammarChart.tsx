import type { GrammarLesson } from "@/lib/daily-practice/curriculum";
import styles from "./daily-practice.module.css";
import { ListenButton } from "./speech";

/** Renders *target* words in bold; everything else stays plain text. */
function Marked({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/g).map((part, index) => part.startsWith("*") && part.endsWith("*") && part.length > 2
    ? <b key={index}>{part.slice(1, -1)}</b>
    : <span key={index}>{part}</span>)}</>;
}

/**
 * Classic reference-chart layout: numbered chart, examples labelled (a), (b), (c) on the left and the
 * explanation beside them on the right. Lessons without an authored chart are shown in the same frame,
 * using their examples and rule.
 */
export default function GrammarChart({ lesson, number, locale }: { lesson: GrammarLesson; number: string; locale: string }) {
  const tr = locale === "tr";
  const rows = lesson.chart?.rows ?? [{ examples: lesson.examples, note: lesson.rule }];
  let label = 0;
  return <figure className={styles.grammarChart} aria-label={`${tr ? "Tablo" : "Chart"} ${number}: ${lesson.title}`}>
    <figcaption className={styles.chartCaption}><span>{tr ? "Tablo" : "Chart"} {number}</span><strong lang="en">{lesson.title}</strong></figcaption>
    <div className={styles.chartRows} lang="en">
      {rows.map((row, rowIndex) => <div className={styles.chartRow} key={rowIndex}>
        <div className={styles.chartExamples}>{row.examples.map(example => {
          const incorrect = example.startsWith("INCORRECT:");
          const text = incorrect ? example.slice("INCORRECT:".length).trim() : example;
          const letter = String.fromCharCode(97 + label++);
          return <p key={example} className={incorrect ? styles.chartIncorrect : undefined}>
            <span className={styles.chartLabel} aria-hidden="true">({letter})</span>
            {incorrect && <span className={styles.chartWrong}>{tr ? "YANLIŞ:" : "INCORRECT:"}</span>}
            <span><Marked text={text}/></span>
            {!incorrect && <ListenButton compact text={text} locale={locale} />}
          </p>;
        })}</div>
        <p className={styles.chartNote}><Marked text={row.note}/></p>
      </div>)}
    </div>
    {lesson.chart?.table && <div className={styles.chartTableWrap}><table className={styles.chartTable} lang="en">
      <thead><tr>{lesson.chart.table.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{lesson.chart.table.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th key={cellIndex} scope="row">{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
    </table></div>}
  </figure>;
}
