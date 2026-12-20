import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { CsvDropzone } from "@/components/ap/CsvDropzone";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { listImages, listSubjects, mockForEditing } from "@/server/services/ap.service";
import {
  addQuestionAction,
  deleteImageAction,
  deleteQuestionAction,
  importCsvAction,
  markMultipleChoiceAction,
  rejectMockAction,
  setMockStatusAction,
  updateMockAction,
  updateQuestionAction,
  uploadImageAction,
} from "@/app/actions/ap";
import { MockForm } from "@/components/ap/MockForm";
import { QuestionFields } from "@/components/ap/QuestionFields";
import { FlashMessage } from "@/components/ap/ApNotice";
import { CSV_HEADER, mockStatusLabel } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP denemesi", "AP mock") };
}

export default async function EditApMockPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const [{ id }, { ok, hata }] = await Promise.all([params, searchParams]);
  const mock = await mockForEditing(user, id).catch(() => null);
  if (!mock) notFound();
  const [subjects, imageRows] = await Promise.all([listSubjects(), listImages(user, mock.id)]);
  const images = imageRows.map((img, i) => ({ id: img.id, label: `${L("Görsel", "Image")} ${i + 1}${img.alt ? `: ${img.alt.slice(0, 40)}` : ""}` }));
  const admin = user.role !== "TEACHER";
  const started = mock.attemptCounts.inProgress + mock.attemptCounts.submitted + mock.attemptCounts.marked > 0;
  const missingKeys = mock.questions.filter((q) => q.type === "MCQ" && !q.answerKey).length;
  const status = (s: "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED", label: string, primary = false) => (
    <form action={setMockStatusAction.bind(null, mock.id, s)}><button type="submit" className={primary ? "primary-button text-xs" : "ghost-button text-xs"}>{label}</button></form>
  );
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <FlashMessage ok={ok} error={hata} />

      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{mock.subject.name} · {mockStatusLabel(locale, mock.status)}</p>
            <h1 className="page-title mt-1">{mock.title}</h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{L(`${mock.timeLimitMinutes} dk · ${mock.questions.length} soru · ${mock.attemptCounts.submitted} değerlendirme bekliyor · ${mock.attemptCounts.marked} değerlendirildi · ${mock.attemptCounts.inProgress} devam ediyor`, `${mock.timeLimitMinutes} min · ${mock.questions.length} questions · ${mock.attemptCounts.submitted} awaiting marking · ${mock.attemptCounts.marked} marked · ${mock.attemptCounts.inProgress} in progress`)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mock.questions.length ? <Link href={`/ap/try/${mock.id}`} className="ghost-button text-xs">{L("Sınav aracında dene", "Try in the exam tool")}</Link> : null}
            {mock.status === "DRAFT" ? (admin ? status("PUBLISHED", L("Yayınla", "Publish"), true) : status("REVIEW", L("Onaya gönder", "Send for approval"), true)) : null}
            {mock.status === "REVIEW" ? <>{admin ? status("PUBLISHED", L("Onayla ve yayınla", "Approve and publish"), true) : null}{admin && mock.ownerTeacherId !== user.id ? null : status("DRAFT", L("Taslağa geri al", "Back to draft"))}</> : null}
            {mock.status === "ARCHIVED" ? status("DRAFT", L("Arşivden geri al", "Restore from archive")) : status("ARCHIVED", L("Arşivle", "Archive"))}
          </div>
        </div>
      </section>

      {mock.status === "REVIEW" && admin && mock.ownerTeacherId !== user.id ? (
        <section className="dashboard-panel" aria-labelledby="reject">
          <h2 id="reject" className="text-lg font-black">{L("Reddet ve öğretmene geri gönder", "Reject and send back to the teacher")}</h2>
          <form action={rejectMockAction.bind(null, mock.id)} className="mt-3 space-y-2">
            <label className="block text-sm font-bold">{L("Neden (öğretmen bildirimde görür)", "Reason (the teacher sees it in a notification)")}
              <textarea name="reason" rows={3} maxLength={500} required className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
            </label>
            <button type="submit" className="ghost-button border border-red-300 text-red-700">{L("Reddet", "Reject")}</button>
          </form>
        </section>
      ) : null}
      <section className="dashboard-panel" aria-labelledby="mark-all">
        <h2 id="mark-all" className="text-lg font-black">{L("Değerlendir", "Mark")}</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          {locale === "tr" ? (
            <>Doğru cevaplar girilince <b>Değerlendir</b>’e basın: gönderilmiş her denemenin çoktan seçmeli cevapları cevap anahtarına göre değerlendirilir. Yazılı cevapları <Link href={`/admin/ap/degerlendirme?mock=${mock.id}`} className="font-bold underline">değerlendirme sırasında</Link> tek tek değerlendirin. Bir denemedeki her soru puanlanınca öğrenci bildirim ve e-posta alır.</>
          ) : (
            <>Once the correct answers are entered, press <b>{L("Değerlendir", "Mark")}</b>: the multiple-choice answers of every submitted attempt are marked against the answer key. Mark written answers one by one in the <Link href={`/admin/ap/degerlendirme?mock=${mock.id}`} className="font-bold underline">marking queue</Link>. When every question in an attempt has a mark, the student gets a notification and an email.</>
          )}
        </p>
        {missingKeys ? <p className="mt-2 text-sm font-semibold text-amber-800">{L(`${missingKeys} çoktan seçmeli sorunun henüz doğru cevabı yok.`, `${missingKeys} multiple-choice question(s) have no correct answer yet.`)}</p> : null}
        <form action={markMultipleChoiceAction.bind(null, mock.id)} className="mt-3">
          <button type="submit" disabled={!mock.attemptCounts.submitted || missingKeys > 0} className="primary-button inline-flex items-center gap-1.5 disabled:opacity-50"><CheckCheck size={16} aria-hidden="true" /> {L(`Değerlendir (${mock.attemptCounts.submitted} deneme)`, `Mark (${mock.attemptCounts.submitted} attempt${mock.attemptCounts.submitted === 1 ? "" : "s"})`)}</button>
        </form>
      </section>

      <details className="dashboard-panel">
        <summary className="cursor-pointer text-lg font-black">{L("Deneme bilgileri ve bölümler", "Mock details and sections")}</summary>
        <div className="mt-4">
          <MockForm action={updateMockAction.bind(null, mock.id)} subjects={subjects} initial={mock} images={images} locked={started} submitLabel={L("Kaydet", "Save")} />
        </div>
      </details>

      <details className="dashboard-panel" open={!imageRows.length && !mock.questions.length ? false : undefined}>
        <summary className="cursor-pointer text-lg font-black">{L("Görseller", "Images")} ({imageRows.length})</summary>
        <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Görselleri doğrudan her sorunun, metnin ve seçeneğin üzerindeki “Görsel yükle” düğmesiyle de ekleyebilirsiniz (yapıştırma ve sürükleme de çalışır). Burada birkaç görseli birden yükleyip sonra sorularda seçebilirsiniz; her biri dosya adıyla listelenir (örn. “Q4 graph”). PNG, JPG, GIF veya WebP; bir seferde toplam 4 MB'a kadar. Yalnızca kendi yaptığınız ya da kullanma hakkınız olan görselleri kullanın.", "You can also add a picture straight on each question, passage and choice with its “Upload image” button (paste and drag work too). Here you can upload several at once and then pick them on the questions; each is listed by its file name (e.g. “Q4 graph”). PNG, JPG, GIF or WebP, up to 4 MB in total per upload. Only use images you made or have the right to use.")}</p>
        <form action={uploadImageAction.bind(null, mock.id)} className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-sm font-bold">{L("Görsel", "Image")}<input type="file" name="image" multiple accept="image/png,image/jpeg,image/gif,image/webp" required className="mt-1 block text-sm font-normal" /></label>
          <label className="min-w-[220px] flex-1 text-sm font-bold">{L("Açıklama (isteğe bağlı; boşsa dosya adı)", "Description (optional; the file name if empty)")}<input name="alt" maxLength={300} placeholder={L("örn. Hız-zaman grafiği", "e.g. Graph of velocity against time")} className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">{L("Yükle", "Upload")}</button>
        </form>
        {imageRows.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {imageRows.map((img, i) => (
              <li key={img.id} className="rounded-xl border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- access-checked private image */}
                <img src={`/ap/image/${img.id}`} alt={img.alt} className="h-28 w-full rounded-lg object-contain" loading="lazy" />
                <p className="mt-1 text-xs font-bold">{images[i].label}</p>
                <form action={deleteImageAction.bind(null, mock.id, img.id)}><button type="submit" className="text-xs font-bold text-red-700 underline">{L("Sil", "Delete")}</button></form>
              </li>
            ))}
          </ul>
        ) : null}
      </details>

      <section className="space-y-3" aria-labelledby="questions">
        <h2 id="questions" className="text-lg font-black">{L("Sorular", "Questions")}</h2>
        {mock.sections.map((section, si) => {
          const list = mock.questions.filter((q) => q.section === si);
          return (
            <div key={si} className="dashboard-panel">
              <h3 className="font-black">{si + 1}. {section.title} <span className="text-sm font-semibold text-[color:var(--muted)]">· {L(`${section.minutes} dk · ${list.length} soru`, `${section.minutes} min · ${list.length} questions`)}</span></h3>
              <ol className="mt-3 space-y-2">
                {list.map((q, qi) => (
                  <li key={q.id}>
                    <details className="rounded-xl border p-3">
                      <summary className="cursor-pointer text-sm">
                        <b>{qi + 1}.</b> {q.type === "MCQ" ? L(`Çoktan seçmeli · cevap: ${q.answerKey ?? "girilmedi"}`, `Multiple choice · answer: ${q.answerKey ?? "not entered"}`) : L(`Açık uçlu${q.wordLimit ? ` · ${q.wordLimit} kelime` : ""}`, `Free response${q.wordLimit ? ` · ${q.wordLimit} words` : ""}`)} · {q.marks} {L("puan", q.marks === 1 ? "mark" : "marks")} — <span className="text-[color:var(--muted)]">{q.prompt.slice(0, 90)}{q.prompt.length > 90 ? "…" : ""}</span>
                      </summary>
                      <form action={updateQuestionAction.bind(null, mock.id, q.id)} className="mt-3 space-y-3">
                        <QuestionFields sections={mock.sections} images={images} q={q} locked={started} />
                        <div className="flex gap-2">
                          <button type="submit" className="primary-button text-xs">{L("Kaydet", "Save")}</button>
                        </div>
                      </form>
                      {!started ? <form action={deleteQuestionAction.bind(null, mock.id, q.id)} className="mt-2"><button type="submit" className="text-xs font-bold text-red-700 underline">{L("Soruyu sil", "Delete question")}</button></form> : null}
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
            <summary className="cursor-pointer text-lg font-black">{L("Soru ekle", "Add a question")}</summary>
            <form action={addQuestionAction.bind(null, mock.id)} className="mt-4 space-y-3">
              <QuestionFields sections={mock.sections} images={images} />
              <button type="submit" className="primary-button">{L("Soruyu ekle", "Add question")}</button>
            </form>
          </details>
          <details className="dashboard-panel">
            <summary className="cursor-pointer text-lg font-black">{L("CSV’den soru yükle", "Upload questions from CSV")}</summary>
            <p className="mt-3 text-sm text-[color:var(--muted)]">{L("İlk satır başlıktır:", "The first row is the header:")} <code className="text-xs">{CSV_HEADER.join(",")}</code>. {L("Bölümler 1’den başlar; type MCQ veya FRQ’dur; answer A–E’dir (sonra girmek için boş bırakın). Herhangi bir satırda sorun varsa hiç soru eklenmez.", "Sections start at 1; type is MCQ or FRQ; answer is A–E (leave it empty to enter it later). If any line has a problem, no questions are added.")}</p>
            <form action={importCsvAction.bind(null, mock.id)} className="mt-3">
              <CsvDropzone autoSubmit hint={L("Dosyayı bıraktığınız anda sorular eklenir.", "The questions are added as soon as you drop the file.")} />
            </form>
          </details>
        </>
      ) : (
        <p className="text-sm text-[color:var(--muted)]">{L("Öğrenciler bu denemeye başladığı için soru eklenemez veya silinemez; soru metni, doğru cevap ve puanlama ölçütü yine de değişebilir.", "Students have started this mock, so questions cannot be added or deleted; the question text, correct answer and rubric can still change.")}</p>
      )}
    </main>
  );
}
