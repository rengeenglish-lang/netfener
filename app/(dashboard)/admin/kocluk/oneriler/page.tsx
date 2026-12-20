import { isAdmin } from "@/lib/roles";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { listSuggestions } from "@/server/services/coaching/suggestions.service";
import { SUGGESTION_KIND_LABEL, SUGGESTION_KIND_LABEL_EN, buildBatchPrompt, buildSuggestionPrompt } from "@/lib/coaching/suggestion-prompt";
import { setSuggestionHandledAction } from "@/app/actions/admin-coaching";
import { CopyPromptButton } from "@/components/admin/CopyPromptButton";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Gelen Koçluk Önerileri", "Coaching Suggestions"), robots: { index: false, follow: false } };
}

const KIND_STYLE: Record<string, string> = {
  SUGGESTION: "bg-emerald-50 text-emerald-900",
  ADVICE: "bg-rose-50 text-rose-900",
  REPORT: "bg-amber-50 text-amber-900",
};

export default async function CoachingSuggestionsPage({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const actor = await getAuthContext();
  if (!actor) redirect("/sign-in");
  if (!isAdmin(actor.role)) forbidden();
  const handled = (await searchParams).durum === "islendi";
  const items = await listSuggestions(handled);

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">{L("Yönetim · Koçluk", "Admin · Coaching")}</p>
        <h1 className="page-title">{L("Gelen Koçluk Önerileri", "Coaching Suggestions")}</h1>
        <p className="page-copy mt-2">
          {L("Öğrencilerin koçluktan gönderdiği öneriler, “Bu öneri yardımcı olmadı” bildirimleri ve sorun bildiren rapor anketleri. Her biri Claude’a doğrudan verilebilecek bir prompt olarak hazır; öğrencinin adı ve e-postası prompta eklenmez.", "Suggestions students sent from coaching, “This advice didn’t help” reports and report surveys that flag a problem. Each is ready as a prompt you can give straight to Claude; the student’s name and email are never added to the prompt.")}
        </p>
      </header>

      <nav className="flex flex-wrap items-center gap-2" aria-label={L("Durum", "Status")}>
        <Link href="/admin/kocluk/oneriler" aria-current={!handled ? "page" : undefined} className={`rounded-full border px-4 py-2 text-sm font-bold ${!handled ? "border-[color:var(--brand)] bg-[color:var(--brand)] text-white" : "border-[color:var(--border)]"}`}>{L("Açık", "Open")}</Link>
        <Link href="/admin/kocluk/oneriler?durum=islendi" aria-current={handled ? "page" : undefined} className={`rounded-full border px-4 py-2 text-sm font-bold ${handled ? "border-[color:var(--brand)] bg-[color:var(--brand)] text-white" : "border-[color:var(--border)]"}`}>{L("İşlendi", "Handled")}</Link>
        {!handled && items.length > 1 ? <span className="ml-auto"><CopyPromptButton primary text={buildBatchPrompt(items)} label={L(`Tümünü tek prompt olarak kopyala (${items.length})`, `Copy all as one prompt (${items.length})`)} /></span> : null}
      </nav>

      {items.length ? (
        <ol className="space-y-4">
          {items.map((s) => {
            const prompt = buildSuggestionPrompt(s);
            return (
              <li key={s.id} className="dashboard-panel space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className={`rounded-full px-3 py-1 ${KIND_STYLE[s.kind] ?? "bg-slate-100"}`}>{(locale === "en" ? SUGGESTION_KIND_LABEL_EN : SUGGESTION_KIND_LABEL)[s.kind] ?? s.kind}</span>
                  <span className="text-[color:var(--muted)]">{s.createdAt.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul", dateStyle: "medium", timeStyle: "short" })}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6">{s.message ?? <span className="italic text-[color:var(--muted)]">{L("Mesaj yazılmamış.", "No message written.")}</span>}</p>
                {s.kind === "REPORT" ? (
                  <p className="text-xs text-[color:var(--muted)]">
                    {L("Rapor faydalı", "Report useful")}: {s.useful === null ? "—" : s.useful ? L("evet", "yes") : L("hayır", "no")} · {L("Görev yükü gerçekçi", "Workload realistic")}: {s.workloadRealistic === null ? "—" : s.workloadRealistic ? L("evet", "yes") : L("hayır", "no")}
                    {s.reminderFrequency ? L(` · Hatırlatmalar: ${s.reminderFrequency}`, ` · Reminders: ${s.reminderFrequency}`) : ""}
                  </p>
                ) : null}
                {s.about ? <p className="rounded-xl bg-[color:var(--canvas)] p-3 text-xs leading-5"><strong>{s.about.type === "proposal" ? L("Plan önerisi", "Plan proposal") : L("Rapor", "Report")}:</strong> {s.about.text}</p> : null}
                <details className="rounded-xl border border-[color:var(--border)] p-3">
                  <summary className="cursor-pointer text-sm font-bold">{L("Claude prompt’unu göster", "Show the Claude prompt")}</summary>
                  <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-[color:var(--canvas)] p-3 text-xs leading-5">{prompt}</pre>
                </details>
                <div className="flex flex-wrap items-center gap-2">
                  <CopyPromptButton text={prompt} />
                  <form action={setSuggestionHandledAction.bind(null, s.id, !handled)}>
                    <button type="submit" className="ghost-button !min-h-10 !py-2 text-sm">{handled ? L("Açığa geri al", "Move back to open") : L("İşlendi olarak işaretle", "Mark as handled")}</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="learning-empty">{handled ? L("İşlendi olarak işaretlenmiş öneri yok.", "No suggestions marked as handled.") : L("Şu an açık öneri yok.", "No open suggestions right now.")}</p>
      )}
    </div>
  );
}
