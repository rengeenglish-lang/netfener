"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Download, FileDown, Printer } from "lucide-react";
import { importSchoolListAction, type SchoolImportState } from "@/app/actions/school-roster";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

const initial: SchoolImportState = { status: "idle" };
type Done = Extract<SchoolImportState, { status: "done" }>;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A clean A4 sheet of the logins in a new window; the browser's print dialog saves it as a PDF. */
function printSheet(d: Done, locale: string) {
  const tr = locale === "tr";
  const site = window.location.origin.replace(/^https?:\/\//, "");
  const rows = d.results.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)}</td><td class="m">${esc(r.login)}</td><td class="m">${r.password ? esc(r.password) : tr ? "(değişmedi)" : "(unchanged)"}</td><td>${esc(r.parentEmails.join(", ") || "—")}</td></tr>`).join("");
  const html = `<!doctype html><html lang="${tr ? "tr" : "en"}"><head><meta charset="utf-8"><title>${esc(d.course.name)} · ${tr ? "Öğrenci girişleri" : "Student logins"}</title>
<style>@page{size:A4;margin:14mm}body{font-family:Inter,Arial,sans-serif;color:#111;font-size:10.5pt}h1{font-size:17pt;margin:0}p{margin:4px 0}.sub{color:#555}
.how{border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;margin:12px 0;background:#f8fafc}table{border-collapse:collapse;width:100%;margin-top:8px}
th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left;vertical-align:top}th{background:#eef2f8;font-size:9pt;text-transform:uppercase;letter-spacing:.03em}
.m{font-family:Menlo,Consolas,monospace;font-size:10pt}.warn{color:#b91c1c;font-weight:700;margin-top:10px}tr{break-inside:avoid}</style></head><body>
<h1>${esc(d.course.name)} · ${tr ? "Öğrenci girişleri" : "Student logins"}</h1>
<p class="sub">${esc(d.group)} · ${d.results.length} ${tr ? "öğrenci" : "students"} · ${new Date().toLocaleDateString(tr ? "tr-TR" : "en-GB")}</p>
<div class="how"><b>${tr ? "Öğrenci nasıl girer?" : "How a student signs in"}</b>
<p>1. ${tr ? "Şu adresi aç" : "Open"} <b>${esc(site)}/sign-in</b></p>
<p>2. ${tr ? "“E-posta veya giriş kodu” alanına <b>giriş kodunu</b>, şifre alanına <b>ilk şifreyi</b> yaz." : "Type the <b>login ID</b> in “Email or login ID” and the <b>first password</b> in the password box."}</p>
<p>3. ${tr ? "Site hemen kendi şifreni ve kendi e-posta adresini belirlemeni ister. Sonra e-postana gelen doğrulama bağlantısını aç. Bundan sonra kendi e-postanla giriş yaparsın." : "The site at once asks you to choose your own password and give your own email. Then open the verification link sent to your email. From then on you sign in with your email."}</p></div>
<table><thead><tr><th>#</th><th>${tr ? "Öğrenci" : "Student"}</th><th>${tr ? "Giriş kodu" : "Login ID"}</th><th>${tr ? "İlk şifre" : "First password"}</th><th>${tr ? "Veli e-postası" : "Parent email"}</th></tr></thead><tbody>${rows}</tbody></table>
<p class="warn">${tr ? "Gizli tutun: ilk şifreler yalnızca bu listede yazılı ve ilk girişte değiştirilmek zorunda." : "Keep private: the first passwords appear only on this list and must be changed at first sign-in."}</p>
<script>window.onload=function(){setTimeout(function(){window.print()},200)}</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}

function downloadCsv(d: Done) {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [["Name", "Login ID", "First password", "Parent email"].map(q).join(","), ...d.results.map((r) => [r.name, r.login, r.password ?? "", r.parentEmails.join("; ")].map(q).join(","))];
  const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${d.group.replace(/\W+/g, "-")}-logins.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function SchoolListImport({ subjects, defaultSubjectId }: { subjects: { id: string; name: string }[]; defaultSubjectId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(importSchoolListAction, initial);

  return (
    <div className="space-y-8">
      <form action={action} className="panel max-w-2xl space-y-4">
        <div>
          <label className="label" htmlFor="file">{L("Okul listesi (CSV)", "School list (CSV)")}</label>
          <input id="file" name="file" type="file" accept=".csv,text/csv" required className="block w-full text-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="group">{L("Sınıf grubu (Grup sütunundaki yazımıyla)", "Class group (as written in the Grup column)")}</label>
            <input id="group" name="group" defaultValue="AP CSP" required className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="subjectId">{L("AP dersi", "AP subject")}</label>
            <select id="subjectId" name="subjectId" defaultValue={defaultSubjectId} className="auth-input">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="resetPending" className="mt-1" /> {L("Henüz giriş yapmamış öğrencilere yeni ilk şifre ver (listeyi kaybettiyseniz)", "Give a new first password to students who have not signed in yet (if you lost the list)")}</label>
        {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-red-700">{state.message}</p> : null}
        <button type="submit" disabled={pending} className="primary-button">{pending ? L("Hesaplar oluşturuluyor…", "Creating accounts…") : L("Hesapları oluştur", "Create the accounts")}</button>
      </form>

      {state.status === "done" ? (
        <section className="panel" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{state.course.name} · {state.results.length} {L("öğrenci", "students")}</h2>
              <p className="text-sm text-[color:var(--muted)]">
                {L(`${state.results.filter((r) => r.status === "created").length} yeni hesap, ${state.results.filter((r) => r.status === "reset").length} yeni ilk şifre, ${state.results.filter((r) => r.status === "exists").length} zaten vardı.`, `${state.results.filter((r) => r.status === "created").length} new accounts, ${state.results.filter((r) => r.status === "reset").length} new first passwords, ${state.results.filter((r) => r.status === "exists").length} already there.`)}{" "}
                <Link href={`/admin/ap/kurslar/${state.course.id}`} className="font-semibold underline">{L("Kursu aç", "Open the course")}</Link>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="primary-button inline-flex items-center gap-2" onClick={() => printSheet(state, locale)}><FileDown size={16} aria-hidden="true" /> {L("PDF indir", "Download PDF")}</button>
              <button type="button" className="secondary-button inline-flex items-center gap-2" onClick={() => downloadCsv(state)}><Download size={16} aria-hidden="true" /> CSV</button>
            </div>
          </div>
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900"><Printer size={14} className="mr-1 inline" aria-hidden="true" />{L("İlk şifreler yalnızca şimdi görünür. Sayfadan ayrılmadan PDF’i indirin (yazdırma penceresinde “PDF olarak kaydet”i seçin).", "The first passwords are shown only now. Download the PDF before leaving this page (choose “Save as PDF” in the print window).")}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs uppercase text-[color:var(--muted)]"><tr><th className="py-2">#</th><th>{L("Öğrenci", "Student")}</th><th>{L("Giriş kodu", "Login ID")}</th><th>{L("İlk şifre", "First password")}</th><th>{L("Veli e-postası", "Parent email")}</th></tr></thead>
              <tbody>
                {state.results.map((r, i) => (
                  <tr key={r.login} className="border-t border-[color:var(--border)]">
                    <td className="py-2">{i + 1}</td><td>{r.name}</td><td className="font-mono">{r.login}</td>
                    <td className="font-mono">{r.password ?? <span className="text-[color:var(--muted)]">{L("(değişmedi)", "(unchanged)")}</span>}</td>
                    <td className="text-xs">{r.parentEmails.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
