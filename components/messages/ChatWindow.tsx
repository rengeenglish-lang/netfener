"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { sendChatAction } from "@/app/actions/chat";
import { intlLocale, t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export type ChatWindowMessage = { id: string; body: string; fromStaff: boolean; senderName: string | null; createdAt: string; readAt: string | null; pending?: boolean };

type Props = {
  messages: ChatWindowMessage[];
  /** Whose screen this is: staff see their team's messages on the right, a student sees their own there. */
  side: "staff" | "student";
  /** Staff only: the student this conversation is with. */
  studentId?: string;
  title: string;
  subtitle?: string;
  initialDraft?: string;
};

const POLL_MS = 4000;
const GROUP_GAP_MS = 5 * 60_000;

/**
 * A messenger-style conversation: bubbles, day dividers, "seen" under your last message, and a
 * composer where Enter sends and Shift+Enter adds a line. New messages arrive by refreshing the
 * page data every few seconds while the tab is visible.
 */
export function ChatWindow({ messages, side, studentId, title, subtitle, initialDraft = "" }: Props) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const [shown, addOptimistic] = useOptimistic(messages, (state, message: ChatWindowMessage) => [...state, message]);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Once on open, so the header's unread badge reflects the messages this page just marked as read.
    router.refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [router]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown.length]);

  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

  const mine = (m: ChatWindowMessage) => (side === "staff" ? m.fromStaff : !m.fromStaff);

  function send() {
    const body = draft.trim();
    if (!body || isPending) return;
    setDraft("");
    setError("");
    startTransition(async () => {
      addOptimistic({ id: `pending-${Date.now()}`, body, fromStaff: side === "staff", senderName: null, createdAt: new Date().toISOString(), readAt: null, pending: true });
      const result = await sendChatAction(studentId ?? null, body);
      if (!result.ok) { setError(result.error); setDraft(body); }
      router.refresh();
    });
  }

  function onKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); }
  }

  // Netfener shows times in Istanbul time everywhere, so server and browser render the same text.
  const TZ = "Europe/Istanbul";
  const dayKey = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: TZ });
  const dayLabel = (iso: string) => {
    const date = new Date(iso);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (dayKey(date) === dayKey(today)) return L("Bugün", "Today");
    if (dayKey(date) === dayKey(yesterday)) return L("Dün", "Yesterday");
    return date.toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: date.getFullYear() === today.getFullYear() ? undefined : "numeric", timeZone: TZ });
  };
  const time = (iso: string) => new Date(iso).toLocaleTimeString(intlLocale(locale), { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  const sameDay = (a: string, b: string) => dayKey(new Date(a)) === dayKey(new Date(b));
  const lastMine = [...shown].reverse().find(mine);

  return (
    <section className="flex h-[min(78dvh,760px)] min-h-[440px] flex-col overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-sm" aria-label={title}>
      <header className="flex items-center gap-3 border-b border-[color:var(--border)] px-4 py-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[color:var(--accent)] text-sm font-black text-[color:var(--on-accent,#fff)]">{title.trim().charAt(0).toLocaleUpperCase(locale) || "N"}</span>
        <div className="min-w-0">
          <p className="truncate font-bold text-[color:var(--foreground)]">{title}</p>
          {subtitle ? <p className="truncate text-xs text-[color:var(--muted)]">{subtitle}</p> : null}
        </div>
      </header>

      <div ref={scroller} className="flex-1 space-y-1 overflow-y-auto bg-[color:color-mix(in_srgb,var(--accent)_4%,var(--surface))] px-3 py-4 sm:px-5" role="log" aria-live="polite" aria-relevant="additions">
        {shown.length === 0 ? (
          <p className="mx-auto mt-10 max-w-xs text-center text-sm text-[color:var(--muted)]">
            {side === "student" ? L("Netfener ekibine merhaba de. Sorularını buradan yazabilirsin; yanıt geldiğinde bildirim alırsın.", "Say hello to the Netfener team. Ask anything here; you'll be notified when they reply.") : L("Henüz mesaj yok. İlk mesajı sen yaz.", "No messages yet. Write the first one.")}
          </p>
        ) : null}
        {shown.map((m, index) => {
          const previous = shown[index - 1];
          const next = shown[index + 1];
          const newDay = !previous || !sameDay(previous.createdAt, m.createdAt);
          const groupedWithNext = next && mine(next) === mine(m) && new Date(next.createdAt).getTime() - new Date(m.createdAt).getTime() < GROUP_GAP_MS && sameDay(next.createdAt, m.createdAt);
          const startsGroup = newDay || !previous || mine(previous) !== mine(m) || new Date(m.createdAt).getTime() - new Date(previous.createdAt).getTime() >= GROUP_GAP_MS;
          const own = mine(m);
          // The team side can be several people, so its groups carry the sender's name.
          const name = startsGroup && m.fromStaff && (side === "student" || own) ? (m.senderName ?? (m.pending ? null : "Netfener")) : null;
          return (
            <div key={m.id}>
              {newDay ? <p className="my-3 text-center text-[11px] font-bold uppercase tracking-wider text-[color:var(--muted)]">{dayLabel(m.createdAt)}</p> : null}
              <div className={`flex ${own ? "justify-end" : "justify-start"} ${startsGroup ? "mt-2" : ""}`}>
                <div className={`max-w-[80%] sm:max-w-[70%] ${own ? "items-end" : "items-start"} flex flex-col`}>
                  {name ? <span className="mb-0.5 px-2 text-[11px] font-semibold text-[color:var(--muted)]">{name}</span> : null}
                  <p className={`whitespace-pre-wrap break-words px-3.5 py-2 text-[15px] leading-snug shadow-sm ${own ? "bg-[color:var(--accent)] text-[color:var(--on-accent,#fff)]" : "bg-[color:var(--surface)] text-[color:var(--foreground)] ring-1 ring-[color:var(--border)]"} ${own ? `rounded-2xl ${groupedWithNext ? "rounded-br-md" : ""} ${startsGroup ? "" : "rounded-tr-md"}` : `rounded-2xl ${groupedWithNext ? "rounded-bl-md" : ""} ${startsGroup ? "" : "rounded-tl-md"}`} ${m.pending ? "opacity-60" : ""}`}>{m.body}</p>
                  {!groupedWithNext ? (
                    <span className="mt-0.5 px-2 text-[11px] text-[color:var(--muted)]">
                      {m.pending ? L("Gönderiliyor…", "Sending…") : time(m.createdAt)}
                      {own && m.id === lastMine?.id && m.readAt ? ` · ${L("Görüldü", "Seen")}` : ""}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form className="flex items-end gap-2 border-t border-[color:var(--border)] p-3" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <label className="sr-only" htmlFor="chat-input">{L("Mesaj yaz", "Write a message")}</label>
        <textarea
          id="chat-input"
          ref={input}
          rows={1}
          value={draft}
          maxLength={4000}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKey}
          placeholder={L("Bir mesaj yaz…", "Write a message…")}
          className="max-h-40 min-h-11 flex-1 resize-none rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2.5 text-[15px] text-[color:var(--foreground)] outline-none focus:border-[color:var(--accent)]"
        />
        <button type="submit" disabled={!draft.trim() || isPending} aria-label={L("Gönder", "Send")} className="grid size-11 shrink-0 place-items-center rounded-full bg-[color:var(--accent)] text-[color:var(--on-accent,#fff)] transition hover:opacity-90 disabled:opacity-40">
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      {error ? <p role="alert" className="px-4 pb-3 text-sm font-semibold text-[color:var(--danger)]">{error}</p> : null}
    </section>
  );
}
