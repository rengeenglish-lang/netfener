"use client";

import { useActionState } from "react";
import Link from "next/link";
import { addStudentsByEmailAction, type AddByEmailState } from "@/app/actions/ap-courses";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/** Add students who already have an account, by email; each address says what happened to it. */
export function CourseAddByEmail({ courseId }: { courseId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState<AddByEmailState, FormData>(addStudentsByEmailAction.bind(null, courseId), { results: [], error: null });
  const label = {
    added: L("Eklendi", "Added"),
    already: L("Zaten kursta", "Already in the course"),
    "no-account": L("Hesabı yok", "No account"),
    "not-student": L("Öğrenci hesabı değil", "Not a student account"),
  } as const;
  const missing = state.results.filter((r) => r.status === "no-account").map((r) => r.email);
  return (
    <form action={action} className="space-y-2">
      <label className="block text-sm font-bold">
        {L("E-posta adresleri (her satıra bir tane, ya da virgülle)", "Email addresses (one per line, or separated by commas)")}
        <textarea name="emails" rows={4} required className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" placeholder={"ayse@example.com\nmehmet@example.com"} />
      </label>
      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Ekleniyor…", "Adding…") : L("Kursa ekle", "Add to course")}</button>
      {state.error ? <p role="alert" className="text-sm font-semibold text-red-700">{state.error}</p> : null}
      {state.results.length ? (
        <ul role="status" className="space-y-1 text-sm">
          {state.results.map((r) => (
            <li key={r.email} className={r.status === "added" ? "text-emerald-700" : r.status === "already" ? "text-[color:var(--muted)]" : "text-amber-800"}>
              <b>{r.email}</b>: {label[r.status]}
            </li>
          ))}
        </ul>
      ) : null}
      {missing.length ? (
        <p className="text-sm">
          {L("Hesabı olmayanlar için önce hesap oluşturun; bu kursu seçerseniz doğrudan kursa eklenirler: ", "Create accounts for those without one first; tick this course there and they join it straight away: ")}
          <Link href={`/admin/ap/ogrenciler?kurs=${courseId}`} className="font-bold underline">{L("Öğrenci hesabı oluştur", "Create student accounts")}</Link>
        </p>
      ) : null}
    </form>
  );
}
