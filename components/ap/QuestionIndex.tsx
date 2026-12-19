import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
/**
 * Numbered jump links to the questions on a marking or result page. Each number links to the
 * question's card (id `q-<questionId>`); the card is highlighted by the browser's :target state.
 */
export async function QuestionIndex({ items }: { items: { id: string; number: number; note?: string }[] }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (!items.length) return null;
  return (
    <nav aria-label={L("Sorular", "Questions")} className="dashboard-panel">
      <p className="mb-2 text-xs font-bold text-[color:var(--muted)]">{L("Bir soruya git", "Jump to a question")}</p>
      <ol className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#q-${item.id}`} className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-sm font-bold hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              {item.number}
              {item.note ? <span className="text-xs font-normal text-[color:var(--muted)]">{item.note}</span> : null}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Classes for a question card that the jump links scroll to and highlight. */
export const QUESTION_CARD_TARGET = "scroll-mt-24 target:ring-2 target:ring-blue-500";
