import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { listEnrollmentsForUser } from "@/server/services/learning.service";
import { listMessagesForStudent } from "@/server/services/messages.service";
import { TeacherMessageForm } from "@/components/messages/TeacherMessageForm";
import { StudentReplyForm } from "@/components/messages/StudentReplyForm";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Mesajlarım", "My Messages") };
}

export default async function StudentMessagesPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { course } = await searchParams;
  const [enrollments, messages] = await Promise.all([listEnrollmentsForUser(user.id), listMessagesForStudent(user.id)]);
  const courses = enrollments.map((e) => ({ id: e.courseId, title: e.course.product.title }));
  const fromNetfener = messages.filter((m) => m.sentById);
  const mine = messages.filter((m) => !m.sentById);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Öğretmenine Sor", "Ask your teacher")}</p>
        <h1 className="page-title">{L("Mesajlarım", "My messages")}</h1>
        <p className="page-copy">{L("Derslerinle ilgili sorularını öğretmenine yaz; yanıtlandığında bildirim alırsın.", "Write your questions about your lessons to your teacher; you'll be notified when they reply.")}</p>
      </div>
      {fromNetfener.length ? (
        <section aria-labelledby="inbox-title">
          <h2 id="inbox-title" className="section-title !text-lg">{L("Netfener'den gelen mesajlar", "Messages from Netfener")}</h2>
          <ul className="mt-4 space-y-3">
            {fromNetfener.map((m) => (
              <li key={m.id} id={`message-${m.id}`} className="dashboard-panel border-l-4 border-l-[color:var(--brand)]">
                <p className="text-xs font-bold text-[color:var(--brand)]">
                  {m.sentBy?.name ?? "Netfener"} · {m.createdAt.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm">{m.body}</p>
                {m.reply ? (
                  <div className="mt-4 rounded-xl bg-[color:var(--brand-soft)] p-4">
                    <p className="text-xs font-bold text-[color:var(--brand)]">{L("Yanıtın", "Your reply")}</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">{m.reply}</p>
                  </div>
                ) : (
                  <StudentReplyForm messageId={m.id} />
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <TeacherMessageForm courses={courses} defaultCourseId={courses.some((c) => c.id === course) ? course : undefined} />
      <section aria-labelledby="history-title">
        <h2 id="history-title" className="section-title !text-lg">{L("Önceki mesajların", "Your earlier messages")}</h2>
        {mine.length ? (
          <ul className="mt-4 space-y-3">
            {mine.map((m) => (
              <li key={m.id} className="dashboard-panel">
                <p className="text-xs font-bold text-[color:var(--muted)]">
                  {m.course?.product.title ?? L("Genel soru", "General question")} · {m.createdAt.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm">{m.body}</p>
                {m.reply ? (
                  <div className="mt-4 rounded-xl bg-[color:var(--brand-soft)] p-4">
                    <p className="text-xs font-bold text-[color:var(--brand)]">{locale === "en" ? `${m.repliedBy?.name ?? "Your teacher"} replied` : `${m.repliedBy?.name ?? "Öğretmenin"} yanıtladı`}</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">{m.reply}</p>
                  </div>
                ) : (
                  <p className="mt-3 text-xs font-semibold text-amber-700">{L("Yanıt bekleniyor", "Awaiting reply")}</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Henüz mesaj göndermedin.", "You haven't sent a message yet.")}</p>
        )}
      </section>
    </div>
  );
}
