import type { Metadata } from "next";
import { requireStaff } from "@/server/auth/context";
import { listMessagesForStaff } from "@/server/services/messages.service";
import { ReplyForm } from "@/components/messages/ReplyForm";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğrenci Mesajları", "Student Messages") };
}

export default async function AdminMessagesPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  await requireStaff();
  const messages = await listMessagesForStaff();
  const waiting = messages.filter((m) => !m.repliedAt).length;
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Öğrenci mesajları", "Student messages")}</h1>
        <p className="page-copy">{waiting ? L(`${waiting} mesaj yanıt bekliyor.`, `${waiting} messages awaiting a reply.`) : L("Yanıt bekleyen mesaj yok.", "No messages awaiting a reply.")}</p>
      </div>
      {messages.length === 0 ? <p className="text-sm text-[color:var(--muted)]">{L("Henüz mesaj yok.", "No messages yet.")}</p> : null}
      <ul className="space-y-4">
        {messages.map((m) => (
          <li key={m.id} className="dashboard-panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold">{m.student.name} <span className="font-normal text-[color:var(--muted)]">({m.student.email})</span></p>
              <span className={`rounded-full px-3 py-1 text-xs font-black ${m.repliedAt ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                {m.repliedAt ? L("Yanıtlandı", "Replied") : L("Yanıt bekliyor", "Awaiting reply")}
              </span>
            </div>
            <p className="mt-1 text-xs text-[color:var(--muted)]">{m.course?.product.title ?? L("Genel soru", "General question")} · {m.createdAt.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}</p>
            <p className="mt-3 whitespace-pre-wrap text-sm">{m.body}</p>
            {m.reply ? (
              <div className="mt-4 rounded-xl bg-[color:var(--brand-soft)] p-4 text-sm">
                <p className="text-xs font-bold text-[color:var(--brand)]">{locale === "en" ? `${m.repliedBy?.name ?? "Teacher"}'s reply` : `${m.repliedBy?.name ?? "Eğitmen"} yanıtı`}</p>
                <p className="mt-1 whitespace-pre-wrap">{m.reply}</p>
              </div>
            ) : (
              <ReplyForm messageId={m.id} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
