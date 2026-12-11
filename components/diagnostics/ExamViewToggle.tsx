import { setExamViewModeAction } from "@/app/actions/exam-view-mode";
import type { ExamViewMode } from "@/lib/diagnostics/exam-view-mode";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function ExamViewToggle({ attemptId, mode }: { attemptId: string; mode: ExamViewMode }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div className="mx-auto flex w-fit gap-2">
      <form action={setExamViewModeAction.bind(null, attemptId, "single")}>
        <button type="submit" className={`pill-tab ${mode === "single" ? "pill-tab-active" : ""}`} disabled={mode === "single"}>
          Soru Soru
        </button>
      </form>
      <form action={setExamViewModeAction.bind(null, attemptId, "booklet")}>
        <button type="submit" className={`pill-tab ${mode === "booklet" ? "pill-tab-active" : ""}`} disabled={mode === "booklet"}>
          {L("Kitapçık Görünümü", "Booklet view")}
        </button>
      </form>
    </div>
  );
}
