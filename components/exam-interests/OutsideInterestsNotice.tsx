import Link from "next/link";
import { Lock } from "lucide-react";
import { interestExam, type InterestCode } from "@/lib/exam-interests";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** Shown instead of study material for an exam the learner hasn't chosen. */
export async function OutsideInterestsNotice({ interests, examName }: { interests: InterestCode[]; examName?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div className="panel mx-auto mt-8 max-w-xl text-center">
      <Lock size={28} aria-hidden="true" className="mx-auto text-[color:var(--muted)]" />
      <p className="mt-3 font-bold">{locale === "en" ? `${examName ? `${examName} content is` : "This content is"} outside the exams you chose.` : <>{examName ? `${examName} içerikleri` : "Bu içerik"} seçtiğin sınavların dışında.</>}</p>
      <p className="mt-2 text-sm text-[color:var(--muted)]">
        {L(`Hazırlandığın sınavlar: ${interests.map((c) => interestExam(c).label).join(", ")}. Bu sınava da çalışmak istersen sınavlarını düzenleyebilirsin (en fazla 2).`, `Your exams: ${interests.map((c) => interestExam(c).label).join(", ")}. If you also want to study for this exam, you can edit your exams (up to 2).`)}
      </p>
      <Link href="/dashboard/sinavlarim" className="primary-button mt-5">{L("Sınavlarımı düzenle", "Edit my exams")}</Link>
    </div>
  );
}
