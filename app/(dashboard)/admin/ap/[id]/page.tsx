import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCheck, Upload } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { listImages, listSubjects, mockForEditing } from "@/server/services/ap.service";
import {
  addQuestionAction,
  deleteImageAction,
  deleteQuestionAction,
  importCsvAction,
  markMultipleChoiceAction,
  setMockStatusAction,
  updateMockAction,
  updateQuestionAction,
  uploadImageAction,
} from "@/app/actions/ap";
import { MockForm } from "@/components/ap/MockForm";
import { QuestionFields } from "@/components/ap/QuestionFields";
import { FlashMessage } from "@/components/ap/ApNotice";
import { CSV_HEADER, MOCK_STATUS_LABEL } from "@/lib/ap";

export const metadata: Metadata = { title: "AP mock" };

export default async function EditApMockPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const user = await requireStaff();
  const [{ id }, { ok, hata }] = await Promise.all([params, searchParams]);
  const mock = await mockForEditing(user, id).catch(() => null);
  if (!mock) notFound();
  const [subjects, imageRows] = await Promise.all([listSubjects(), listImages(user, mock.id)]);
  const images = imageRows.map((img, i) => ({ id: img.id, label: `Image ${i + 1}${img.alt ? `: ${img.alt.slice(0, 40)}` : ""}` }));
  const admin = user.role !== "TEACHER";
  const started = mock.attemptCounts.inProgress + mock.attemptCounts.submitted + mock.attemptCounts.marked > 0;
  const missingKeys = mock.questions.filter((q) => q.type === "MCQ" && !q.answerKey).length;
  const status = (s: "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED", label: string, primary = false) => (
    <form action={setMockStatusAction.bind(null, mock.id, s)}><button type="submit" className={primary ? "primary-button text-xs" : "ghost-button text-xs"}>{label}</button></form>
  );
  return (
    <main lang="en" className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP mocks</Link>
      <FlashMessage ok={ok} error={hata} />

      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{mock.subject.name} · {MOCK_STATUS_LABEL[mock.status]}</p>
            <h1 className="page-title mt-1">{mock.title}</h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{mock.timeLimitMinutes} min · {mock.questions.length} questions · {mock.attemptCounts.submitted} awaiting marking · {mock.attemptCounts.marked} marked · {mock.attemptCounts.inProgress} in progress</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mock.questions.length ? <Link href={`/ap/try/${mock.id}`} className="ghost-button text-xs">Try in the exam tool</Link> : null}
            {mock.status === "DRAFT" ? (admin ? status("PUBLISHED", "Publish", true) : status("REVIEW", "Send for approval", true)) : null}
            {mock.status === "REVIEW" ? <>{admin ? status("PUBLISHED", "Approve and publish", true) : null}{status("DRAFT", "Back to draft")}</> : null}
            {mock.status === "ARCHIVED" ? status("DRAFT", "Restore from archive") : status("ARCHIVED", "Archive")}
          </div>
        </div>
      </section>

      <section className="dashboard-panel" aria-labelledby="mark-all">
        <h2 id="mark-all" className="text-lg font-black">Mark</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Once the correct answers are entered, press <b>Mark</b>: the multiple-choice answers of every submitted attempt are marked against the answer key.
          Mark written answers one by one in the <Link href={`/admin/ap/degerlendirme?mock=${mock.id}`} className="font-bold underline">marking queue</Link>. When every question in an attempt has a mark, the student gets a notification and an email.
        </p>
        {missingKeys ? <p className="mt-2 text-sm font-semibold text-amber-800">{missingKeys} multiple-choice question(s) have no correct answer yet.</p> : null}
        <form action={markMultipleChoiceAction.bind(null, mock.id)} className="mt-3">
          <button type="submit" disabled={!mock.attemptCounts.submitted || missingKeys > 0} className="primary-button inline-flex items-center gap-1.5 disabled:opacity-50"><CheckCheck size={16} aria-hidden="true" /> Mark ({mock.attemptCounts.submitted} attempt{mock.attemptCounts.submitted === 1 ? "" : "s"})</button>
        </form>
      </section>

      <details className="dashboard-panel">
        <summary className="cursor-pointer text-lg font-black">Mock details and sections</summary>
        <div className="mt-4">
          <MockForm action={updateMockAction.bind(null, mock.id)} subjects={subjects} initial={mock} images={images} locked={started} submitLabel="Save" />
        </div>
      </details>

      <details className="dashboard-panel" open={!imageRows.length && !mock.questions.length ? false : undefined}>
        <summary className="cursor-pointer text-lg font-black">Images ({imageRows.length})</summary>
        <p className="mt-2 text-sm text-[color:var(--muted)]">Upload graphs, diagrams, tables or sources here, then choose them on a question (or as the reference sheet). PNG, JPG, GIF or WebP up to 3.5 MB; only use images you made or have the right to use.</p>
        <form action={uploadImageAction.bind(null, mock.id)} className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-sm font-bold">Image<input type="file" name="image" accept="image/png,image/jpeg,image/gif,image/webp" required className="mt-1 block text-sm font-normal" /></label>
          <label className="min-w-[220px] flex-1 text-sm font-bold">Description for screen readers<input name="alt" required maxLength={300} placeholder="e.g. Graph of velocity against time" className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">Upload</button>
        </form>
        {imageRows.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {imageRows.map((img, i) => (
              <li key={img.id} className="rounded-xl border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- access-checked private image */}
                <img src={`/ap/image/${img.id}`} alt={img.alt} className="h-28 w-full rounded-lg object-contain" loading="lazy" />
                <p className="mt-1 text-xs font-bold">{images[i].label}</p>
                <form action={deleteImageAction.bind(null, mock.id, img.id)}><button type="submit" className="text-xs font-bold text-red-700 underline">Delete</button></form>
              </li>
            ))}
          </ul>
        ) : null}
      </details>

      <section className="space-y-3" aria-labelledby="questions">
        <h2 id="questions" className="text-lg font-black">Questions</h2>
        {mock.sections.map((section, si) => {
          const list = mock.questions.filter((q) => q.section === si);
          return (
            <div key={si} className="dashboard-panel">
              <h3 className="font-black">{si + 1}. {section.title} <span className="text-sm font-semibold text-[color:var(--muted)]">· {section.minutes} min · {list.length} questions</span></h3>
              <ol className="mt-3 space-y-2">
                {list.map((q, qi) => (
                  <li key={q.id}>
                    <details className="rounded-xl border p-3">
                      <summary className="cursor-pointer text-sm">
                        <b>{qi + 1}.</b> {q.type === "MCQ" ? `Multiple choice · answer: ${q.answerKey ?? "not entered"}` : `Free response${q.wordLimit ? ` · ${q.wordLimit} words` : ""}`} · {q.marks} {q.marks === 1 ? "mark" : "marks"} — <span className="text-[color:var(--muted)]">{q.prompt.slice(0, 90)}{q.prompt.length > 90 ? "…" : ""}</span>
                      </summary>
                      <form action={updateQuestionAction.bind(null, mock.id, q.id)} className="mt-3 space-y-3">
                        <QuestionFields sections={mock.sections} images={images} q={q} locked={started} />
                        <div className="flex gap-2">
                          <button type="submit" className="primary-button text-xs">Save</button>
                        </div>
                      </form>
                      {!started ? <form action={deleteQuestionAction.bind(null, mock.id, q.id)} className="mt-2"><button type="submit" className="text-xs font-bold text-red-700 underline">Delete question</button></form> : null}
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
            <summary className="cursor-pointer text-lg font-black">Add a question</summary>
            <form action={addQuestionAction.bind(null, mock.id)} className="mt-4 space-y-3">
              <QuestionFields sections={mock.sections} images={images} />
              <button type="submit" className="primary-button">Add question</button>
            </form>
          </details>
          <details className="dashboard-panel">
            <summary className="cursor-pointer text-lg font-black">Upload questions from CSV</summary>
            <p className="mt-3 text-sm text-[color:var(--muted)]">The first row is the header: <code className="text-xs">{CSV_HEADER.join(",")}</code>. Sections start at 1; type is MCQ or FRQ; answer is A–E (leave it empty to enter it later). If any line has a problem, no questions are added.</p>
            <form action={importCsvAction.bind(null, mock.id)} className="mt-3 flex flex-wrap items-center gap-3">
              <input type="file" name="file" accept=".csv,text/csv" required aria-label="CSV file" className="text-sm" />
              <button type="submit" className="ghost-button inline-flex items-center gap-1.5"><Upload size={16} aria-hidden="true" /> Upload</button>
            </form>
          </details>
        </>
      ) : (
        <p className="text-sm text-[color:var(--muted)]">Students have started this mock, so questions cannot be added or deleted; the question text, correct answer and rubric can still change.</p>
      )}
    </main>
  );
}
