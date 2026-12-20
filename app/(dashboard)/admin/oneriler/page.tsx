import type { Metadata } from "next";
import { requireOwner } from "@/server/auth/context";
import { listSuggestions } from "@/server/services/suggestions.service";
import { markSuggestionReadAction } from "@/app/actions/suggestions";
import { ROLE_LABEL } from "@/lib/roles";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öneriler", "Suggestions") };
}

/** The Super Admin's inbox of "Suggestion to Netfener" messages from every kind of user. */
export default async function SuggestionsPage({ searchParams }: { searchParams: Promise<{ okunmamis?: string }> }) {
  const user = await requireOwner();
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { okunmamis } = await searchParams;
  const unreadOnly = okunmamis === "1";
  const rows = await listSuggestions(user, { unreadOnly });
  const when = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });
  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Öneriler", "Suggestions")}</h1>
        <p className="page-copy mt-1">{L("Öğrencilerin, öğretmenlerin ve yöneticilerin “Netfener’e öneri gönder” düğmesiyle gönderdikleri. Yeni bir öneri geldiğinde bildirim alırsınız.", "Sent by students, teachers and admins with the “Send a suggestion” button. You get a notification for each new one.")}</p>
        <div className="mt-4 flex gap-2 text-sm">
          <a href="/admin/oneriler" className={unreadOnly ? "ghost-button" : "primary-button"}>{L("Tümü", "All")}</a>
          <a href="/admin/oneriler?okunmamis=1" className={unreadOnly ? "primary-button" : "ghost-button"}>{L("Okunmamış", "Unread")}</a>
        </div>
      </section>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((s) => (
            <li key={s.id} className={`dashboard-panel ${s.readAt ? "opacity-75" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[color:var(--muted)]">
                <span>
                  <b className="text-sm text-[color:var(--foreground)]">{s.user.name}</b> · {s.user.email} · {t(locale, ...(ROLE_LABEL[s.role] ?? [s.role, s.role]))}
                </span>
                <span>{when.format(s.createdAt)}{s.page ? ` · ${s.page}` : ""}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{s.body}</p>
              <form action={markSuggestionReadAction.bind(null, s.id, !s.readAt)} className="mt-3">
                <button type="submit" className="text-xs font-bold underline">{s.readAt ? L("Okunmadı olarak işaretle", "Mark as unread") : L("Okundu olarak işaretle", "Mark as read")}</button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="dashboard-panel text-sm text-[color:var(--muted)]">{unreadOnly ? L("Okunmamış öneri yok.", "No unread suggestions.") : L("Henüz öneri yok.", "No suggestions yet.")}</p>
      )}
    </main>
  );
}
