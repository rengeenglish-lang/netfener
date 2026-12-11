import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getMySpeaking, recordingsOf } from "@/server/services/ielts-speaking.service";
import { deleteMySpeakingAction } from "@/app/actions/ielts-speaking";
import { ActionButton } from "@/components/coaching/ActionButton";
import { SpeakingRecordingList, SpeakingScoreCard, SpeakingStatus, speakingTestTitle } from "@/components/ielts/SpeakingSubmissionParts";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "IELTS Speaking Değerlendirmesi", "IELTS Speaking Assessment") };
}

type Props = { params: Promise<{ id: string }> };

export default async function MySpeakingDetailPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const user = await getAuthContext();
  if (!user) return null;
  const s = await getMySpeaking(user.id, id);
  if (!s) notFound();
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" });

  return (
    <div>
      <Link href="/dashboard/ielts-speaking" className="ghost-button mb-4 -ml-4"><ArrowLeft size={18} /> {L("Tüm gönderimler", "All submissions")}</Link>
      <p className="eyebrow">IELTS Speaking</p>
      <h1 className="page-title">{speakingTestTitle(s.testId)}</h1>
      <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[color:var(--muted)]">
        {L("Gönderim", "Submitted")}: {date.format(s.submittedAt)} <SpeakingStatus status={s.status} />
      </p>

      {s.status === "REVIEWED" ? (
        <div className="panel mt-6 space-y-4">
          <SpeakingScoreCard scores={s} />
          <div>
            <p className="eyebrow">{L("Öğretmen geri bildirimi", "Teacher feedback")}{s.reviewedBy?.name ? ` · ${s.reviewedBy.name}` : ""}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{s.feedback}</p>
          </div>
          <p className="text-xs text-[color:var(--muted)]">{L("Bu puanlar bir öğretmenin tahminidir; resmî IELTS sonucu değildir.", "These scores are a teacher's estimate; they are not an official IELTS result.")}</p>
        </div>
      ) : (
        <p className="panel mt-6 text-sm leading-6">{L("Kayıtların bir öğretmen tarafından dinleniyor. Değerlendirme tamamlanınca bildirim alacaksın.", "A teacher is listening to your recordings. You'll be notified when the assessment is done.")}</p>
      )}

      <div className="mt-8">
        <SpeakingRecordingList id={s.id} testId={s.testId} recordings={recordingsOf(s.recordings)} />
      </div>

      <div className="mt-10 border-t border-[color:var(--border)] pt-6">
        <p className="mb-3 text-sm text-[color:var(--muted)]">{L("Bu gönderimi ve tüm ses kayıtlarını kalıcı olarak silebilirsin.", "You can permanently delete this submission and all its recordings.")}</p>
        <ActionButton
          action={deleteMySpeakingAction.bind(null, s.id)}
          label={L("Gönderimi ve kayıtları sil", "Delete submission and recordings")}
          pendingLabel="Siliniyor…"
          confirm={L("Bu gönderim ve tüm ses kayıtları kalıcı olarak silinecek. Emin misin?", "This submission and all its recordings will be permanently deleted. Are you sure?")}
        />
      </div>
    </div>
  );
}
