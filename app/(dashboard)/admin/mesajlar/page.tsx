import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { db } from "@/server/db";
import { findStudentsForChat, getChatThread, listConversations, markChatRead } from "@/server/services/chat.service";
import { ChatWindow } from "@/components/messages/ChatWindow";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğrenci Mesajları", "Student Messages") };
}

type Props = { searchParams: Promise<{ student?: string; q?: string }> };

/** Messenger-style inbox: conversations on the left, the open chat on the right (one at a time on phones). */
export default async function AdminMessagesPage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  await requireStaff();
  const { student: studentId, q = "" } = await searchParams;
  const student = studentId ? await db.user.findUnique({ where: { id: studentId }, select: { id: true, name: true, email: true } }) : null;
  if (student) await markChatRead(student.id, "staff");
  const [conversations, matches, thread] = await Promise.all([listConversations(), findStudentsForChat(q), student ? getChatThread(student.id) : Promise.resolve([])]);
  const unreadTotal = conversations.reduce((sum, c) => sum + c.unread, 0);
  const when = (date: Date) => {
    const key = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    const today = key(new Date()) === key(date);
    return today ? date.toLocaleTimeString(intlLocale(locale), { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }) : date.toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", timeZone: "Europe/Istanbul" });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-4">
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Öğrenci mesajları", "Student messages")}</h1>
        <p className="page-copy">{unreadTotal ? L(`${unreadTotal} okunmamış mesaj`, `${unreadTotal} unread messages`) : L("Okunmamış mesaj yok.", "No unread messages.")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
        <aside className={`${student ? "hidden md:flex" : "flex"} h-[min(78dvh,760px)] min-h-[440px] flex-col overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)]`} aria-label={L("Sohbetler", "Conversations")}>
          <form className="border-b border-[color:var(--border)] p-3" action="/admin/mesajlar">
            {student ? <input type="hidden" name="student" value={student.id} /> : null}
            <label className="sr-only" htmlFor="chat-search">{L("Öğrenci ara", "Find a student")}</label>
            <div className="flex items-center gap-2 rounded-full border border-[color:var(--border)] px-3">
              <Search size={16} aria-hidden="true" className="text-[color:var(--muted)]" />
              <input id="chat-search" name="q" defaultValue={q} placeholder={L("Yeni sohbet: ad veya e-posta", "New chat: name or email")} className="h-10 flex-1 bg-transparent text-sm outline-none" />
            </div>
          </form>
          <div className="flex-1 overflow-y-auto">
            {q.trim().length >= 2 ? (
              <div className="border-b border-[color:var(--border)] p-2">
                <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[color:var(--muted)]">{L("Öğrenciler", "Students")}</p>
                {matches.length ? matches.map((m) => (
                  <Link key={m.id} href={`/admin/mesajlar?student=${m.id}`} className="block rounded-xl px-3 py-2 text-sm hover:bg-[color:var(--accent-soft)]">
                    <span className="font-semibold">{m.name ?? m.email}</span> <span className="text-xs text-[color:var(--muted)]">{m.email}</span>
                  </Link>
                )) : <p className="px-3 py-2 text-sm text-[color:var(--muted)]">{L("Eşleşen öğrenci yok.", "No matching students.")}</p>}
              </div>
            ) : null}
            {conversations.length === 0 ? <p className="p-4 text-sm text-[color:var(--muted)]">{L("Henüz sohbet yok. Yukarıdan bir öğrenci arayarak başlayın.", "No conversations yet. Find a student above to start one.")}</p> : null}
            <ul>
              {conversations.map((c) => {
                const active = c.studentId === student?.id;
                return (
                  <li key={c.studentId}>
                    <Link href={`/admin/mesajlar?student=${c.studentId}`} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 px-3 py-3 transition ${active ? "bg-[color:var(--accent-soft)]" : "hover:bg-[color:color-mix(in_srgb,var(--accent)_6%,var(--surface))]"}`}>
                      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-[color:color-mix(in_srgb,var(--accent)_18%,var(--surface))] font-black text-[color:var(--accent-strong)]">{(c.student.name ?? c.student.email).charAt(0).toLocaleUpperCase(locale)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={`truncate text-sm ${c.unread ? "font-black" : "font-semibold"}`}>{c.student.name ?? c.student.email}</span>
                          <span className="shrink-0 text-[11px] text-[color:var(--muted)]">{when(c.createdAt)}</span>
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span className={`truncate text-xs ${c.unread ? "font-semibold text-[color:var(--foreground)]" : "text-[color:var(--muted)]"}`}>{c.fromStaff ? L("Siz: ", "You: ") : ""}{c.body}</span>
                          {c.unread ? <span className="grid min-w-5 shrink-0 place-items-center rounded-full bg-[color:var(--accent)] px-1.5 text-[11px] font-black text-[color:var(--on-accent,#fff)]">{c.unread}</span> : null}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <div className={student ? "" : "hidden md:block"}>
          {student ? (
            <>
              <Link href="/admin/mesajlar" className="mb-2 inline-flex items-center gap-1 text-sm font-bold text-[color:var(--accent-strong)] md:hidden"><ArrowLeft size={16} aria-hidden="true" />{L("Sohbetler", "Conversations")}</Link>
              <ChatWindow
                key={student.id}
                side="staff"
                studentId={student.id}
                title={student.name ?? student.email}
                subtitle={student.email}
                messages={thread.map((m) => ({ ...m, createdAt: m.createdAt.toISOString(), readAt: m.readAt?.toISOString() ?? null }))}
              />
              <Link href={`/admin/students/${student.id}`} className="mt-2 inline-block text-xs font-bold text-[color:var(--accent-strong)] hover:underline">{L("Öğrenci profilini aç", "Open the student's profile")}</Link>
            </>
          ) : (
            <div className="grid h-[min(78dvh,760px)] min-h-[440px] place-items-center rounded-2xl border border-dashed border-[color:var(--border)] p-6 text-center text-sm text-[color:var(--muted)]">
              {L("Bir sohbet seçin ya da soldan bir öğrenci arayıp yeni sohbet başlatın.", "Pick a conversation, or find a student on the left to start a new one.")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
