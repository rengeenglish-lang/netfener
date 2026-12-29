"use client";

import { useActionState, useRef, useState } from "react";
import { FileSpreadsheet, UserPlus } from "lucide-react";
import { createStudentAccountsAction, type RosterState } from "@/app/actions/ap-roster";
import { PASSWORD_MIN, ROSTER_MAX_ROWS, ROSTER_TEMPLATE } from "@/lib/ap-roster";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const STATUS: Record<string, { label: string; className: string }> = {
  created: { label: "Created", className: "text-emerald-700" },
  exists: { label: "Already has an account: not changed", className: "text-amber-800" },
  "bad-domain": { label: "This email domain cannot receive mail: check the address", className: "text-red-700" },
};
const STATUS_TR: Record<string, string> = { created: "Oluşturuldu", exists: "Zaten hesabı var: değiştirilmedi", "bad-domain": "Bu e-posta alan adı posta alamıyor: adresi kontrol edin" };

/** Paste or drop the class list; the accounts are made and each student gets a verification email. */
export function RosterForm({ subjects, courses = [], courseId }: { subjects: { id: string; name: string; mine: boolean }[]; courses?: { id: string; name: string; subjectName: string }[]; courseId?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(createStudentAccountsAction, { done: false, results: [], errors: [] } as RosterState);
  const text = useRef<HTMLTextAreaElement>(null);
  const [over, setOver] = useState(false);
  const [loaded, setLoaded] = useState("");

  async function load(file: File | undefined) {
    if (!file || !text.current) return;
    if (file.size > 1_000_000) return alert(L("Dosya 1 MB’tan büyük.", "The file is larger than 1 MB."));
    text.current.value = await file.text();
    setLoaded(file.name);
  }

  const box = (s: { id: string; name: string; mine: boolean }) => <label key={s.id} className="flex items-center gap-1.5"><input type="checkbox" name="subjectId" value={s.id} defaultChecked={state.subjectIds ? state.subjectIds.includes(s.id) : s.mine} /> {s.name}</label>;
  const created = state.results.filter((r) => r.status === "created");
  const unsent = created.filter((r) => !r.emailSent).length;
  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); void load(e.dataTransfer.files[0]); }}
          className={`rounded-2xl border-2 border-dashed p-3 transition-colors ${over ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border-strong)]"}`}
        >
          <label htmlFor="roster" className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
            <span>{L("Öğrenciler: her satıra bir tane,", "Students: one per line,")} <code className="text-xs font-normal">{L("ad, e-posta, şifre", "name, email, password")}</code></span>
            <span className="inline-flex items-center gap-1.5 text-xs font-normal text-[color:var(--muted)]"><FileSpreadsheet size={14} aria-hidden="true" />{loaded ? L(`${loaded} yüklendi`, `Loaded ${loaded}`) : L("ya da CSV / Excel’den dışa aktarılmış bir dosyayı buraya bırakın", "or drop a CSV / Excel-exported file here")}</span>
          </label>
          <textarea key={`t-${state.text ?? ""}`} defaultValue={state.text ?? ""} ref={text} id="roster" name="roster" required rows={8} spellCheck={false} placeholder={"name,email,password\nAyşe Yılmaz,ayse.yilmaz@gmail.com,Spring-2027"} className="mt-2 w-full rounded-lg border px-3 py-2 font-mono text-sm" />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[color:var(--muted)]">
            <span>{L(`Başlık satırı isteğe bağlı. Virgül, noktalı virgül veya sekme (tablodan yapıştırılmış) hepsi çalışır. Bir seferde en fazla ${ROSTER_MAX_ROWS} öğrenci.`, `A header row is optional. Commas, semicolons or tabs (pasted from a spreadsheet) all work. Up to ${ROSTER_MAX_ROWS} students at a time.`)}</span>
            <label className="cursor-pointer font-bold text-[color:var(--brand)] underline">{L("Dosya seç", "Choose a file")}<input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={(e) => void load(e.target.files?.[0])} /></label>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">
            {L("Şifresi olmayan satırlar için şifre", "Password for rows without one")} <span className="font-normal text-[color:var(--muted)]">{L(`(isteğe bağlı, en az ${PASSWORD_MIN} karakter)`, `(optional, at least ${PASSWORD_MIN} characters)`)}</span>
            <input key={`p-${state.defaultPassword ?? ""}`} defaultValue={state.defaultPassword ?? ""} name="defaultPassword" type="text" autoComplete="off" minLength={PASSWORD_MIN} maxLength={128} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
          </label>
          {subjects.length ? (
            <fieldset className="text-sm">
              <legend className="font-bold">{L("Şu AP derslerine ekle", "Add them to these AP subjects")}</legend>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {subjects.filter((s) => s.mine).map(box)}
              </div>
              {subjects.some((s) => !s.mine) ? (
                <details className="mt-1" open={subjects.every((s) => !s.mine) || Boolean(state.subjectIds?.some((id) => subjects.find((s) => s.id === id && !s.mine)))}>
                  <summary className="cursor-pointer text-xs font-bold text-[color:var(--muted)]">{L("Diğer dersler", "Other subjects")}</summary>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{subjects.filter((s) => !s.mine).map(box)}</div>
                </details>
              ) : null}
            </fieldset>
          ) : null}
        </div>
        {courses.length ? (
          <fieldset className="text-sm">
            <legend className="font-bold">{L("Şu kurslara ekle (o kursun dersi de eklenir; hesabı olanlar da kursa girer)", "Put them in these courses (adds the course subject too; students who already have an account join as well)")}</legend>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {courses.map((c) => (
                <label key={c.id} className="flex items-center gap-1.5"><input type="checkbox" name="courseId" value={c.id} defaultChecked={state.courseIds ? state.courseIds.includes(c.id) : c.id === courseId} /> {c.name}{c.name !== c.subjectName ? <span className="text-[color:var(--muted)]"> · {c.subjectName}</span> : null}</label>
              ))}
            </div>
          </fieldset>
        ) : null}
        <p className="rounded-xl bg-[color:var(--canvas)] p-3 text-sm text-[color:var(--muted)]">
          {locale === "tr" ? (
            <>Her öğrencinin <b>gerçek e-posta adresini</b> kullanın. Her öğrenciye doğrulama bağlantısı içeren bir e-posta gider ve öğrenci <b>doğrulayana kadar AP denemelerini veya panelini açamaz</b>: yeni denemeler ve sonuçlar bu adrese bildirilir. Şifreleri öğrencilere kendiniz verin; şifreler asla e-postayla gönderilmez. Zaten Netfener hesabı olan adresler değiştirilmez.</>
          ) : (
            <>Use each student&rsquo;s <b>real email address</b>. Each student gets an email with a verification link, and <b>cannot open their AP mocks or dashboard until they verify it</b>: that address is where they are told about new mocks and their results. Give students their passwords yourself; passwords are never emailed. Addresses that already have a Netfener account are left unchanged.</>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="primary-button inline-flex items-center gap-1.5"><UserPlus size={16} aria-hidden="true" />{pending ? L("Hesaplar oluşturuluyor…", "Creating accounts…") : L("Hesapları oluştur", "Create accounts")}</button>
          <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(ROSTER_TEMPLATE)}`} download="students-template.csv" className="text-sm font-bold text-[color:var(--brand)] underline">{L("Örnek dosyayı indir", "Download a sample file")}</a>
        </div>
      </form>

      {state.done ? (
        <section aria-live="polite" className="rounded-xl border p-4">
          {state.errors.length ? (
            <>
              <p className="font-bold text-red-700">{L("Hiçbir şey oluşturulmadı. Bunları düzeltip tekrar deneyin:", "Nothing was created. Fix these and try again:")}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{state.errors.slice(0, 30).map((e) => <li key={e}>{e}</li>)}</ul>
              {state.errors.length > 30 ? <p className="mt-1 text-sm">{L(`…ve ${state.errors.length - 30} tane daha.`, `…and ${state.errors.length - 30} more.`)}</p> : null}
            </>
          ) : (
            <>
              <p className="font-bold">{L(`${created.length} hesap oluşturuldu${state.results.length > created.length ? `, ${state.results.length - created.length} atlandı` : ""}.${created.length && !unsent ? " Doğrulama e-postaları gönderildi." : ""}`, `${created.length} account${created.length === 1 ? "" : "s"} created${state.results.length > created.length ? `, ${state.results.length - created.length} skipped` : ""}.${created.length && !unsent ? " Verification emails sent." : ""}`)}</p>
              {unsent ? <p className="mt-1 text-sm font-semibold text-amber-800">{L(`${unsent} e-posta şu anda gönderilemedi; aşağıdaki listede “Yeniden gönder”i kullanın.`, `${unsent} email${unsent === 1 ? "" : "s"} could not be sent right now; use “Send again” in the list below.`)}</p> : null}
              <table className="mt-3 w-full text-left text-sm">
                <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-1">{L("Satır", "Line")}</th><th>{L("Ad", "Name")}</th><th>{L("E-posta", "Email")}</th><th>{L("Sonuç", "Result")}</th></tr></thead>
                <tbody>{state.results.map((r) => <tr key={r.line} className="border-t border-[color:var(--border)]"><td className="py-1.5">{r.line}</td><td>{r.name}</td><td>{r.email}</td><td className={`font-semibold ${STATUS[r.status].className}`}>{locale === "tr" ? STATUS_TR[r.status] : STATUS[r.status].label}</td></tr>)}</tbody>
              </table>
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}
