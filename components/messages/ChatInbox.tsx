"use client";
import { useEffect, useRef, useState } from "react";

type Thread = { id: string; name: string; unread: boolean; lastMessageAt: string };
type Entry = { id: string; body: string; senderId: string; createdAt: string; sender: { name: string | null; role: string } };
type Detail = { thread: { id: string; body: string; reply: string | null; studentName: string | null; createdAt: string; repliedAt: string | null; lastMessageAt: string; otherId: string | null; blocked: boolean; blockedByMe: boolean }; entries: Entry[]; more: boolean };
type Report = { id: string; reason: string; reporter: { name: string | null }; thread: { body: string; student: { name: string | null }; recipient: { name: string | null } | null; entries: { id: string; body: string; sender: { name: string | null } }[] } };
async function request(url: string, payload?: unknown) {
  const response = await fetch(url, { cache: "no-store", ...(payload ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) } : {}) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "İşlem tamamlanamadı.");
  return result;
}
const date = (value: string) => new Date(value).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export function ChatInbox({ userId, admin = false, initialThread = "" }: { userId: string; admin?: boolean; initialThread?: string }) {
  const log = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const [thread, setThread] = useState(initialThread);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [available, setAvailable] = useState(false);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [version, setVersion] = useState(0);
  const [recipient, setRecipient] = useState<{ id: string; name: string } | null>(null);
  const [search, setSearch] = useState("");
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [body, setBody] = useState("");
  const [reason, setReason] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const latestEntryId = detail?.entries.at(-1)?.id;
  useEffect(() => { if (followLatest.current && log.current) log.current.scrollTop = log.current.scrollHeight; }, [latestEntryId, detail?.thread.id]);
  useEffect(() => {
    let cancelled = false;
    let busy = false;
    async function refresh() {
      if (document.visibilityState === "hidden" || busy) return;
      busy = true;
      try {
        const [inbox, conversation, moderation] = await Promise.all([request(`/api/chat?page=${page}`), thread ? request(`/api/chat?thread=${encodeURIComponent(thread)}`) : null, admin ? request("/api/chat?reports=1") : null]);
        if (cancelled) return;
        setThreads(inbox.threads); setAvailable(inbox.available); setMore(inbox.more); setDetail(previous => conversation && previous && previous.thread.id === conversation.thread.id ? { ...conversation, more: previous.entries.length > conversation.entries.length ? previous.more : conversation.more, entries: Array.from(new Map([...previous.entries, ...conversation.entries].map((e: Entry) => [e.id, e])).values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)) } : conversation); setReports(moderation?.reports ?? []); setError("");
        if (conversation && document.hasFocus()) { await request("/api/chat", { action: "read", thread, through: conversation.thread.lastMessageAt }); if (!cancelled) setThreads(rows => rows.map(row => row.id === thread ? { ...row, unread: false } : row)); }
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Sohbet yüklenemedi."); }
      finally { busy = false; if (!cancelled) setLoading(false); }
    }
    void refresh();
    const timer = setInterval(() => void refresh(), 10000);
    document.addEventListener("visibilitychange", refresh);
    return () => { cancelled = true; clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [thread, page, version, admin]);
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      if (!available || search.trim().length < 2) { setStudents([]); return; }
      void request(`/api/chat?search=${encodeURIComponent(search)}`).then(r => { if (!cancelled) setStudents(r.students); }).catch(() => { if (!cancelled) setStudents([]); });
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [search, available]);
  async function command(payload: unknown, message?: string) {
    setPending(true); setError(""); setNotice("");
    try { const result = await request("/api/chat", payload); setVersion(v => v + 1); if (message) setNotice(message); return result; }
    catch (e) { setError(e instanceof Error ? e.message : "İşlem tamamlanamadı."); return null; }
    finally { setPending(false); }
  }
  function choose(id: string) { followLatest.current = true; setThread(id); setDetail(null); setRecipient(null); setBody(""); setReason(""); setLoading(true); }
  return <div className="space-y-5">
    <h1 className="page-title">Sohbet</h1><p className="page-copy">{admin ? "Öğrenci destek sohbetleri ve bildirilen konuşmalar." : "Yönetime yaz veya mesajlaşmaya izin veren öğrencilerle iletişim kur."} Yeni mesajlar açık sayfada yaklaşık 10 saniyede bir kontrol edilir.</p>
    {error && <p role="alert" className="rounded-xl border border-red-400 p-3">{error} <button className="underline" onClick={() => setVersion(v => v + 1)}>Tekrar dene</button></p>}
    {notice && <p role="status" className="rounded-xl border p-3">{notice}</p>}
    {!admin && <section className="dashboard-panel space-y-3"><label className="flex items-center gap-3"><input type="checkbox" checked={available} disabled={pending} onChange={e => void command({ action: "preference", available: e.target.checked })} />Diğer öğrenciler beni adımla bulabilsin ve mesaj gönderebilsin.</label><p className="text-xs text-[color:var(--muted)]">Kapalıyken öğrenci aramasında görünmezsin ve öğrenci mesajları gönderilip alınamaz. Yönetimle mesajlaşma açık kalır. E-posta ve telefon numaran paylaşılmaz.</p>
      <button className="secondary-button" onClick={() => { choose(""); setLoading(false); }}>Yönetime yaz</button>
      {available && <div><label htmlFor="chat-student" className="text-sm font-bold">Öğrenci bul</label><input id="chat-student" className="auth-input mt-2" value={search} maxLength={80} onChange={e => setSearch(e.target.value)} placeholder="En az iki harf yaz" /><ul>{students.map(s => <li key={s.id}><button className="w-full rounded-lg p-3 text-left hover:bg-[color:var(--canvas)]" onClick={() => { choose(""); setRecipient(s); setLoading(false); setSearch(""); }}>{s.name ?? "Öğrenci"}</button></li>)}</ul>{search.length >= 2 && !students.length && <p className="text-sm">Mesajlaşmaya açık öğrenci bulunamadı.</p>}</div>}
    </section>}
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <section className="dashboard-panel"><h2 className="text-lg font-bold">Konuşmalar {threads.some(t => t.unread) && <span className="text-sm">· Yeni mesaj</span>}</h2>{loading && !threads.length && <p role="status">Yükleniyor…</p>}{!loading && !threads.length && <p className="mt-3 text-sm">Henüz sohbet yok.</p>}
        <ul className="mt-3 space-y-2">{threads.map(t => <li key={t.id}><button className={`w-full rounded-xl border p-3 text-left ${thread === t.id ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)]" : ""}`} aria-current={thread === t.id ? "true" : undefined} onClick={() => choose(t.id)}><strong>{t.name}</strong>{t.unread && <span className="ml-2 text-xs font-bold">Okunmadı</span>}<time className="mt-1 block text-xs">{date(t.lastMessageAt)}</time></button></li>)}</ul>
        <nav className="mt-4 flex gap-3" aria-label="Sohbet sayfaları">{page > 1 && <button onClick={() => setPage(p => p - 1)}>Önceki</button>}{more && <button onClick={() => setPage(p => p + 1)}>Sonraki</button>}</nav>
      </section>
      <section className="dashboard-panel min-w-0 space-y-4" aria-label="Konuşma">
        <h2 className="text-lg font-bold">{thread ? threads.find(t => t.id === thread)?.name ?? "Sohbet" : recipient?.name ?? (admin ? "Bir sohbet seç" : "Netfener Yönetim")}</h2>
        {thread && loading && !detail && <p role="status">Mesajlar yükleniyor…</p>}
        {detail && <div ref={log} onScroll={e => { const node = e.currentTarget; followLatest.current = node.scrollHeight - node.scrollTop - node.clientHeight < 50; }} className="max-h-[55vh] space-y-3 overflow-y-auto rounded-xl border p-3" role="log" aria-label="Mesajlar" aria-live="polite">
          <article className="rounded-xl bg-[color:var(--canvas)] p-3"><p className="text-xs font-bold">{detail.thread.studentName ?? "Öğrenci"} · {date(detail.thread.createdAt)}</p><p className="whitespace-pre-wrap break-words">{detail.thread.body}</p></article>
          {detail.thread.reply && <article className="rounded-xl border p-3"><p className="text-xs font-bold">Öğretmen / Yönetim</p><p className="whitespace-pre-wrap break-words">{detail.thread.reply}</p></article>}
          {detail.more && <button className="underline" onClick={async () => { try { const older = await request(`/api/chat?thread=${thread}&before=${detail.entries[0].id}`); setDetail(d => d ? { ...d, entries: [...older.entries, ...d.entries], more: older.more } : d); } catch { setError("Eski mesajlar yüklenemedi."); } }}>Önceki mesajları yükle</button>}
          {detail.entries.map(e => <article key={e.id} className={`rounded-xl p-3 ${e.senderId === userId ? "ml-5 bg-[color:var(--accent-soft)]" : "mr-5 bg-[color:var(--canvas)]"}`}><p className="text-xs font-bold">{e.senderId === userId ? "Sen" : e.sender.name ?? "Yönetim"} · {date(e.createdAt)}</p><p className="whitespace-pre-wrap break-words">{e.body}</p></article>)}
        </div>}
        {detail?.thread.blocked && <p>Bu sohbette mesajlaşma engellendi.</p>}
        {(!admin || thread) && <form onSubmit={async e => { e.preventDefault(); const result = await command({ action: "send", body, ...(thread ? { thread } : recipient ? { recipient: recipient.id } : {}) }); if (result) { setBody(""); setThread(result.thread); setRecipient(null); } }} className="space-y-3"><label htmlFor="chat-body" className="text-sm font-bold">Mesajın</label><textarea id="chat-body" className="auth-input" rows={3} maxLength={4000} required value={body} onChange={e => setBody(e.target.value)} disabled={pending || Boolean(detail?.thread.blocked)} /><button className="primary-button" disabled={pending || !body.trim() || Boolean(detail?.thread.blocked)}>{pending ? "Gönderiliyor…" : "Gönder"}</button></form>}
        {detail?.thread.otherId && !admin && <div className="space-y-3 border-t pt-4"><button className="secondary-button" disabled={pending} onClick={() => void command({ action: detail.thread.blockedByMe ? "unblock" : "block", thread })}>{detail.thread.blockedByMe ? "Engeli kaldır" : "Öğrenciyi engelle"}</button><details><summary className="cursor-pointer py-2 font-bold">Sohbeti bildir</summary><p className="text-xs">Bildirilen sohbetin mesajları yönetim tarafından incelenebilir.</p><label htmlFor="chat-report" className="sr-only">Bildirim nedeni</label><textarea id="chat-report" className="auth-input mt-2" value={reason} onChange={e => setReason(e.target.value)} maxLength={1000} placeholder="Neden bildiriyorsun?" /><button className="secondary-button mt-2" disabled={pending || reason.trim().length < 5} onClick={() => void command({ action: "report", thread, reason }, "Bildirimin yönetime iletildi.")}>Bildir</button></details></div>}
      </section>
    </div>
    {admin && <section className="dashboard-panel"><h2 className="section-title">Bildirilen sohbetler</h2><p className="text-sm">Bildirim nedeni, ilk mesaj ve son 20 mesaj gösterilir.</p>{!reports.length && <p>Açık bildirim yok.</p>}{reports.map(r => <details className="mt-3 rounded-xl border p-4" key={r.id}><summary className="cursor-pointer font-bold">{r.reporter.name ?? "Öğrenci"}: {r.reason}</summary><p className="mt-2 text-sm">{r.thread.student.name} ↔ {r.thread.recipient?.name}</p><p className="mt-2 whitespace-pre-wrap break-words">{r.thread.body}</p>{r.thread.entries.slice().reverse().map(e => <p className="mt-2 whitespace-pre-wrap break-words" key={e.id}><strong>{e.sender.name}: </strong>{e.body}</p>)}<button className="secondary-button mt-3" disabled={pending} onClick={() => void command({ action: "resolve", report: r.id }, "Bildirim kapatıldı.")}>İncelendi olarak kapat</button></details>)}</section>}
  </div>;
}
