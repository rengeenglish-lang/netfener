import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { listEnrollmentsForUser } from "@/server/services/learning.service";
import { getChatThread, markChatRead } from "@/server/services/chat.service";
import { ChatWindow } from "@/components/messages/ChatWindow";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Mesajlarım", "My Messages") };
}

/** The student's chat with the Netfener team. A ?course= link starts the message with that course's name. */
export default async function StudentMessagesPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { course } = await searchParams;
  await markChatRead(user.id, "student");
  const [messages, enrollments] = await Promise.all([getChatThread(user.id), course ? listEnrollmentsForUser(user.id) : Promise.resolve([])]);
  const courseTitle = enrollments.find((e) => e.courseId === course)?.course.product.title;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-8 sm:px-6">
      <div>
        <p className="eyebrow">{L("Öğretmenine sor", "Ask your teacher")}</p>
        <h1 className="page-title">{L("Mesajlarım", "My messages")}</h1>
      </div>
      <ChatWindow
        side="student"
        title="Netfener"
        subtitle={L("Öğretmenlerin ve destek ekibi · genellikle aynı gün yanıt verir", "Your teachers and support team · usually reply the same day")}
        initialDraft={courseTitle ? `${courseTitle}: ` : ""}
        messages={messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString(), readAt: m.readAt?.toISOString() ?? null }))}
      />
    </div>
  );
}
