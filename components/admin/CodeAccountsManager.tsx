"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Printer, RefreshCw, UserPlus } from "lucide-react";
import { createCodeAccountAction, regenerateCodeAction, setCodeAccountActiveAction, type CodeCard } from "@/app/actions/code-accounts";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { CopyPromptButton } from "@/components/admin/CopyPromptButton";

type Account = { id: string; name: string; role: string; isActive: boolean; createdAt: string; courses: string[]; code: string | null };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Cut-out sign-in cards for the codes shown on this page; the print dialog saves them as a PDF. */
function printCards(cards: CodeCard[], locale: string) {
  const tr = locale === "tr";
  const site = window.location.origin.replace(/^https?:\/\//, "");
  const html = `<!doctype html><html lang="${tr ? "tr" : "en"}"><head><meta charset="utf-8"><title>${tr ? "Giriş kodları" : "Sign-in codes"}</title>
<style>@page{size:A4;margin:12mm}body{font-family:Inter,Arial,sans-serif;color:#111}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8mm}
.card{border:1.5px dashed #94a3b8;border-radius:10px;padding:10px 14px;break-inside:avoid}.n{font-size:13pt;font-weight:800}.c{font:700 20pt Menlo,Consolas,monospace;letter-spacing:.12em;margin:6px 0}
.s{font-size:9pt;color:#475569}</style></head><body><div class="grid">${cards.map((c) => `<div class="card"><div class="n">${esc(c.name)}</div><div class="c">${esc(c.code)}</div>
<div class="s">${tr ? `${esc(site)}/sign-in → “Giriş kodun var mı?” kutusuna bu kodu yaz. Kodu kimseyle paylaşma; kaybedersen yöneticine söyle.` : `${esc(site)}/sign-in → type this code in “Have a sign-in code?”. Do not share it; if you lose it, tell your admin.`}</div></div>`).join("")}</div>
<script>window.onload=function(){setTimeout(function(){window.print()},200)}</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
}

type Option = { id: string; name: string };

export function CodeAccountsManager({ accounts, courses, exams = [], cambridge = [] }: { accounts: Account[]; courses: Option[]; exams?: Option[]; cambridge?: Option[] }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [cards, setCards] = useState<CodeCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT");
  // What the new student studies: any of the owner's AP courses, Netfener exams and Cambridge levels.
  const [picked, setPicked] = useState<Record<"courseIds" | "exams" | "esolLevels", string[]>>({ courseIds: [], exams: [], esolLevels: [] });
  const toggle = (group: keyof typeof picked, id: string) => setPicked((p) => ({ ...p, [group]: p[group].includes(id) ? p[group].filter((x) => x !== id) : [...p[group], id] }));
  const byId = new Map(accounts.map((a) => [a.id, a]));

  const show = (card: CodeCard) => setCards((cs) => [card, ...cs.filter((c) => c.id !== card.id)]);
  const handle = (r: { ok: true; card?: CodeCard } | { ok: false; message: string }) => {
    if (!r.ok) setError(r.message);
    else { setError(null); if (r.card) show({ ...r.card, name: r.card.name || byId.get(r.card.id)?.name || "" }); router.refresh(); }
    return r.ok;
  };

  return (
    <div className="space-y-8">
      <form
        className="panel max-w-2xl space-y-4"
        onSubmit={(e) => { e.preventDefault(); start(async () => { if (handle(await createCodeAccountAction({ name, role, ...(role === "STUDENT" ? picked : {}) }))) { setName(""); setPicked({ courseIds: [], exams: [], esolLevels: [] }); } }); }}
      >
        <h2 className="flex items-center gap-2 text-lg font-bold"><UserPlus size={18} aria-hidden="true" /> {L("Yeni kodlu hesap", "New code account")}</h2>
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <label className="block text-sm font-semibold">{L("Ad soyad", "Full name")}
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={120} className="auth-input mt-1" />
          </label>
          <label className="block text-sm font-semibold">{L("Hesap türü", "Account type")}
            <select value={role} onChange={(e) => setRole(e.target.value as "STUDENT" | "TEACHER")} className="auth-input mt-1">
              <option value="STUDENT">{L("Öğrenci", "Student")}</option>
              <option value="TEACHER">{L("Öğretmen", "Teacher")}</option>
            </select>
          </label>
        </div>
        {role === "STUDENT" ? (
          <fieldset className="space-y-3 rounded-xl border border-[color:var(--border)] p-3">
            <legend className="px-1 text-sm font-semibold">{L("Kurslar ve sınavlar (isteğe bağlı, birden fazla seçilebilir)", "Courses and exams (optional, choose any)")}</legend>
            {([
              ["courseIds", L("AP kursları", "AP courses"), courses],
              ["exams", L("Sınavlar", "Exams"), exams],
              ["esolLevels", L("Cambridge English (Çocuk Alanı)", "Cambridge English (Kids Area)"), cambridge],
            ] as const).map(([group, title, options]) => options.length ? (
              <div key={group}>
                <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{title}</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {options.map((o) => {
                    const on = picked[group].includes(o.id);
                    return (
                      <label key={o.id} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${on ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)] font-semibold" : "border-[color:var(--border)]"}`}>
                        <input type="checkbox" checked={on} onChange={() => toggle(group, o.id)} className="accent-[color:var(--brand)]" /> {o.name}
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : null)}
          </fieldset>
        ) : null}
        {error ? <p role="alert" className="text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="submit" disabled={pending} className="primary-button">{pending ? L("Oluşturuluyor…", "Creating…") : L("Hesabı ve kodu oluştur", "Create account and code")}</button>
      </form>

      {cards.length ? (
        <section className="panel" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold"><KeyRound size={18} aria-hidden="true" /> {L("Yeni kodlar", "New codes")}</h2>
            <button type="button" className="primary-button inline-flex items-center gap-2" onClick={() => printCards(cards, locale)}><Printer size={16} aria-hidden="true" /> {L("Kartları yazdır / PDF", "Print cards / PDF")}</button>
          </div>
          <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bu kodları aşağıdaki listede her zaman görebilirsiniz.", "You can always see these codes again in the list below.")}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {cards.map((c) => (
              <li key={c.id} className="rounded-xl border border-dashed border-[color:var(--border)] p-4">
                <p className="font-bold">{c.name}</p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <p className="select-all font-mono text-2xl font-extrabold tracking-[.15em]">{c.code}</p>
                  <CopyPromptButton text={c.code} label={L("Kodu kopyala", "Copy code")} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">{L("Kodlu hesaplar", "Code accounts")} ({accounts.length})</h2>{accounts.some((a) => a.code) ? <button type="button" className="secondary-button inline-flex items-center gap-2" onClick={() => printCards(accounts.filter((a) => a.code && a.isActive).map((a) => ({ id: a.id, name: a.name, role: a.role, code: a.code! })), locale)}><Printer size={16} aria-hidden="true" /> {L("Tüm kartları yazdır", "Print all cards")}</button> : null}</div>
        {accounts.length === 0 ? <p className="mt-3 text-sm text-[color:var(--muted)]">{L("Henüz kodlu hesap yok.", "No code accounts yet.")}</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="text-xs uppercase text-[color:var(--muted)]"><tr><th className="py-2">{L("Ad", "Name")}</th><th>{L("Giriş kodu", "Sign-in code")}</th><th>{L("Tür", "Type")}</th><th>{L("Kurslar ve sınavlar", "Courses and exams")}</th><th>{L("Durum", "Status")}</th><th>{L("Oluşturuldu", "Created")}</th><th /></tr></thead>
              <tbody>
                {accounts.map((a) => (
                  <tr key={a.id} className="border-t border-[color:var(--border)]">
                    <td className="py-2 font-semibold">{a.name}</td>
                    <td className="whitespace-nowrap pr-3">{a.code ? <span className="inline-flex items-center gap-2"><span className="select-all font-mono text-base font-extrabold tracking-[.12em]">{a.code}</span><CopyPromptButton text={a.code} label={L("Kopyala", "Copy")} /></span> : <span className="text-xs text-[color:var(--muted)]">{L("Görmek için “Yeni kod” verin", "Give a “New code” to see it")}</span>}</td><td>{a.role === "TEACHER" ? L("Öğretmen", "Teacher") : L("Öğrenci", "Student")}</td>
                    <td className="text-xs">{a.courses.join(", ") || "—"}</td>
                    <td>{a.isActive ? <span className="font-semibold text-emerald-700">{L("Açık", "Active")}</span> : <span className="font-semibold text-slate-500">{L("Kapalı", "Off")}</span>}</td>
                    <td className="text-xs text-[color:var(--muted)]">{new Date(a.createdAt).toLocaleDateString(locale === "tr" ? "tr-TR" : "en-GB")}</td>
                    <td className="whitespace-nowrap py-2 text-right">
                      <button type="button" disabled={pending} className="secondary-button !min-h-8 !px-3 !py-1 text-xs" onClick={() => { if (confirm(L(`${a.name} için yeni kod verilsin mi? Eski kod hemen çalışmaz olur.`, `Give ${a.name} a new code? The old code stops working at once.`))) start(async () => { handle(await regenerateCodeAction(a.id)); }); }}><RefreshCw size={13} aria-hidden="true" /> {L("Yeni kod", "New code")}</button>{" "}
                      <button type="button" disabled={pending} className="secondary-button !min-h-8 !px-3 !py-1 text-xs" onClick={() => start(async () => { handle(await setCodeAccountActiveAction(a.id, !a.isActive)); })}>{a.isActive ? L("Kapat", "Turn off") : L("Aç", "Turn on")}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
