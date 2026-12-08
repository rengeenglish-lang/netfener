import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCheck, Upload } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { listSubjects, mockForEditing } from "@/server/services/ap.service";
import {
  addQuestionAction,
  deleteQuestionAction,
  importCsvAction,
  markMultipleChoiceAction,
  setMockStatusAction,
  updateMockAction,
  updateQuestionAction,
} from "@/app/actions/ap";
import { MockForm } from "@/components/ap/MockForm";
import { QuestionFields } from "@/components/ap/QuestionFields";
import { FlashMessage } from "@/components/ap/ApNotice";
import { CSV_HEADER, MOCK_STATUS_LABEL } from "@/lib/ap";

export const metadata: Metadata = { title: "AP denemesi" };

export default async function EditApMockPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const user = await requireStaff();
  const [{ id }, { ok, hata }] = await Promise.all([params, searchParams]);
  const mock = await mockForEditing(user, id).catch(() => null);
  if (!mock) notFound();
  const subjects = await listSubjects();
  const admin = user.role !== "TEACHER";
  const started = mock.attemptCounts.inProgress + mock.attemptCounts.submitted + mock.attemptCounts.marked > 0;
  const missingKeys = mock.questions.filter((q) => q.type === "MCQ" && !q.answerKey).length;
  const status = (s: "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED", label: string, primary = false) => (
    <form action={setMockStatusAction.bind(null, mock.id, s)}><button type="submit" className={primary ? "primary-button text-xs" : "ghost-button text-xs"}>{label}</button></form>
  );
  return (
    <main className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP denemeleri</Link>
      <FlashMessage ok={ok} error={hata} />

      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{mock.subject.name} · {MOCK_STATUS_LABEL[mock.status]}</p>
            <h1 className="page-title mt-1">{mock.title}</h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{mock.timeLimitMinutes} dk · {mock.questions.length} soru · {mock.attemptCounts.submitted} değerlendirme bekliyor · {mock.attemptCounts.marked} değerlendirildi · {mock.attemptCounts.inProgress} devam ediyor</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mock.status === "DRAFT" ? (admin ? status("PUBLISHED", "Yayınla", true) : status("REVIEW", "Onaya gönder", true)) : null}
            {mock.status === "REVIEW" ? <>{admin ? status("PUBLISHED", "Onayla ve yayınla", true) : null}{status("DRAFT", "Taslağa geri al")}</> : null}
            {mock.status === "ARCHIVED" ? status("DRAFT", "Arşivden çıkar") : status("ARCHIVED", "Arşivle")}
          </div>
        </div>
      </section>

      <section className="dashboard-panel" aria-labelledby="mark-all">
        <h2 id="mark-all" className="text-lg font-black">Değerlendir</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Çoktan seçmeli soruların doğru cevaplarını girdikten sonra <b>Değerlendir</b>&rsquo;e bas: teslim edilmiş tüm denemelerin çoktan seçmeli soruları cevap anahtarına göre puanlanır.
          Yazılı cevapları <Link href={`/admin/ap/degerlendirme?mock=${mock.id}`} className="font-bold underline">değerlendirme sırasından</Link> tek tek puanlarsın. Bir denemenin tüm soruları puanlanınca öğrenciye bildirim ve e-posta gider.
        </p>
        {missingKeys ? <p className="mt-2 text-sm font-semibold text-amber-800">{missingKeys} çoktan seçmeli sorunun doğru cevabı henüz girilmedi.</p> : null}
        <form action={markMultipleChoiceAction.bind(null, mock.id)} className="mt-3">
          <button type="submit" disabled={!mock.attemptCounts.submitted || missingKeys > 0} className="primary-button inline-flex items-center gap-1.5 disabled:opacity-50"><CheckCheck size={16} aria-hidden="true" /> Değerlendir ({mock.attemptCounts.submitted} deneme)</button>
        </form>
      </section>

      <details className="dashboard-panel">
        <summary className="cursor-pointer text-lg font-black">Deneme bilgileri ve bölümler</summary>
        <div className="mt-4">
          <MockForm action={updateMockAction.bind(null, mock.id)} subjects={subjects} initial={mock} locked={started} submitLabel="Kaydet" />
        </div>
      </details>

      <section className="space-y-3" aria-labelledby="questions">
        <h2 id="questions" className="text-lg font-black">Sorular</h2>
        {mock.sections.map((section, si) => {
          const list = mock.questions.filter((q) => q.section === si);
          return (
            <div key={si} className="dashboard-panel">
              <h3 className="font-black">{si + 1}. {section.title} <span className="text-sm font-semibold text-[color:var(--muted)]">· {section.minutes} dk · {list.length} soru</span></h3>
              <ol className="mt-3 space-y-2">
                {list.map((q, qi) => (
                  <li key={q.id}>
                    <details className="rounded-xl border p-3">
                      <summary className="cursor-pointer text-sm">
                        <b>{qi + 1}.</b> {q.type === "MCQ" ? `Çoktan seçmeli · cevap: ${q.answerKey ?? "girilmedi"}` : `Yazılı${q.wordLimit ? ` · ${q.wordLimit} kelime` : ""}`} · {q.marks} puan — <span className="text-[color:var(--muted)]">{q.prompt.slice(0, 90)}{q.prompt.length > 90 ? "…" : ""}</span>
                      </summary>
                      <form action={updateQuestionAction.bind(null, mock.id, q.id)} className="mt-3 space-y-3">
                        <QuestionFields sections={mock.sections} q={q} locked={started} />
                        <div className="flex gap-2">
                          <button type="submit" className="primary-button text-xs">Kaydet</button>
                        </div>
                      </form>
                      {!started ? <form action={deleteQuestionAction.bind(null, mock.id, q.id)} className="mt-2"><button type="submit" className="text-xs font-bold text-red-700 underline">Soruyu sil</button></form> : null}
                    </details>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </section>

      {!started ? (
        <>
          <details className="dashboard-panel" open={!mock.questions.length}>
            <summary className="cursor-pointer text-lg font-black">Soru ekle</summary>
            <form action={addQuestionAction.bind(null, mock.id)} className="mt-4 space-y-3">
              <QuestionFields sections={mock.sections} />
              <button type="submit" className="primary-button">Soruyu ekle</button>
            </form>
          </details>
          <details className="dashboard-panel">
            <summary className="cursor-pointer text-lg font-black">CSV ile soru yükle</summary>
            <p className="mt-3 text-sm text-[color:var(--muted)]">İlk satır başlık: <code className="text-xs">{CSV_HEADER.join(",")}</code>. Bölüm 1&rsquo;den başlar; tür MCQ veya FRQ; cevap A–E (boş bırakıp sonra girebilirsin). Dosyada bir hata varsa hiçbir soru eklenmez.</p>
            <form action={importCsvAction.bind(null, mock.id)} className="mt-3 flex flex-wrap items-center gap-3">
              <input type="file" name="file" accept=".csv,text/csv" required aria-label="CSV dosyası" className="text-sm" />
              <button type="submit" className="ghost-button inline-flex items-center gap-1.5"><Upload size={16} aria-hidden="true" /> Yükle</button>
            </form>
          </details>
        </>
      ) : (
        <p className="text-sm text-[color:var(--muted)]">Öğrenciler bu denemeye başladığı için soru eklenemez veya silinemez; soru metni, doğru cevap ve ölçüt değiştirilebilir.</p>
      )}
    </main>
  );
}
