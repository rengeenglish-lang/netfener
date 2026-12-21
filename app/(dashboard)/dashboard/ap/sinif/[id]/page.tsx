import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Clock, Eye, Lock, Maximize, Video } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { ClassExamError, lobbyFor } from "@/server/services/ap-class-exams.service";
import { startClassExamAction } from "@/app/actions/ap-class-exams";
import { LobbyWatcher } from "@/components/ap/LobbyWatcher";
import { FlashMessage } from "@/components/ap/ApNotice";
import { AP_HOME, totalMinutes } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sınıf sınavı", "Class exam"), robots: { index: false } };
}

/** The exam lobby: what to expect, the "Join exam room" button for live exams, and the start button. */
export default async function ClassExamLobby({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  const { id } = await params;
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/dashboard/ap/sinif/${id}`)}`);
  const lobby = await lobbyFor(user, id).catch((e) => {
    if (e instanceof ClassExamError) notFound();
    throw e;
  });
  const { hata } = await searchParams;
  const when = (d: Date) => d.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "full", timeStyle: "short" });
  const done = lobby.attempt && lobby.attempt.status !== "IN_PROGRESS";
  const running = lobby.attempt?.status === "IN_PROGRESS";
  const live = lobby.mode === "LIVE";
  return (
    <main lang={locale} className="mx-auto max-w-3xl space-y-5">
      {!done && lobby.state !== "closed" ? <LobbyWatcher assignmentId={lobby.id} state={lobby.state} /> : null}
      <Link href={AP_HOME} className="text-sm font-bold underline">{L("← AP denemelerim", "← My AP mocks")}</Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{lobby.courseName} · {lobby.teacherName}</p>
        <h1 className="page-title">{lobby.title}</h1>
        <p className="page-copy mt-1">
          {live ? L("Canlı sınıf sınavı: öğretmeniniz başlattığında herkes birlikte başlar.", "Live class exam: everyone starts together when your teacher starts it.") : L("Son teslim tarihli sınav: açık olduğu sürece istediğiniz zaman başlayabilirsiniz.", "Exam with a deadline: start any time while it is open.")}
        </p>
      </header>
      <FlashMessage error={hata} />

      <section className="dashboard-panel space-y-3">
        <p className="flex items-center gap-2 text-sm"><Clock size={16} aria-hidden="true" /> {L(`${lobby.sections.length} bölüm · toplam ${totalMinutes(lobby.sections)} dakika`, `${lobby.sections.length} section(s) · ${totalMinutes(lobby.sections)} minutes in total`)}{lobby.calculator ? L(" · hesap makinesi var", " · calculator allowed") : ""}</p>
        {lobby.dueAt ? <p className="text-sm font-bold">{L("Son teslim", "Deadline")}: {when(lobby.dueAt)} <span className="font-normal text-[color:var(--muted)]">{L("(bu saatte yaptıklarınız otomatik gönderilir)", "(whatever you have done is submitted automatically then)")}</span></p> : null}
        {!lobby.dueAt && lobby.opensAt && live ? <p className="text-sm">{L("Planlanan başlangıç", "Planned start")}: <b>{when(lobby.opensAt)}</b></p> : null}
        <ul className="space-y-1 text-sm text-[color:var(--muted)]">
          <li className="flex items-start gap-2"><Maximize size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {L("Sınav tam ekranda açılır. Tam ekrandan çıkmak, pencereyi küçültmek, başka bir pencereye ya da sekmeye geçmek, kopyala-yapıştır ve yazdırma ekranınızda uyarı olarak çıkar ve öğretmeninize bildirilir.", "The exam opens in full screen. Leaving full screen, minimising, switching to another window or tab, copy/paste and printing show a warning on your screen and are reported to your teacher.")}</li>
          <li className="flex items-start gap-2"><Eye size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {L("Sınav sırasında öğretmeniniz sınav sayfasındaki imlecinizi ve ekranınızdaki soruyu görebilir (masaüstünüzü ya da diğer uygulamaları göremez).", "During the exam your teacher can see your pointer on the exam page and the question on your screen (not your desktop or other apps).")}</li>
          <li className="flex items-start gap-2"><Lock size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {L("Cevaplarınız birkaç saniyede bir kaydedilir; bağlantı koparsa geri geldiğinde gönderilir.", "Your answers save every few seconds; if the connection drops they are sent when it returns.")}</li>
        </ul>
      </section>

      {live && lobby.hasMeeting && lobby.state !== "closed" && !done ? (
        <section className="dashboard-panel flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">{L("Sınav odası (görüntülü görüşme). Sınav tam ekranda olduğu için görüşmeye mümkünse telefonunuzdan ya da ikinci bir cihazdan katılın.", "Exam room (video call). The exam runs in full screen, so join the call from your phone or a second device if you can.")}</p>
          <a href={`/dashboard/ap/sinif/${lobby.id}/oda`} target="_blank" rel="noopener noreferrer" className="secondary-button inline-flex items-center gap-2"><Video size={17} aria-hidden="true" /> {L("Sınav odasına katıl", "Join exam room")}</a>
        </section>
      ) : null}

      <section className="dashboard-panel text-center">
        {done ? (
          <>
            <p className="font-bold">{L("Bu sınavı gönderdiniz.", "You have submitted this exam.")}</p>
            <Link href={`${AP_HOME}/sonuc/${lobby.attempt!.id}`} className="secondary-button mt-3 inline-flex">{L("Sonucum", "My result")}</Link>
          </>
        ) : running ? (
          <form action={startClassExamAction.bind(null, lobby.id)}><button type="submit" className="primary-button">{L("Sınava dön", "Return to the exam")}</button></form>
        ) : lobby.state === "open" ? (
          <form action={startClassExamAction.bind(null, lobby.id)}><button type="submit" className="primary-button text-base">{L("Sınavı başlat", "Start the exam")}</button></form>
        ) : lobby.state === "waiting" ? (
          <p className="flex items-center justify-center gap-2 font-bold"><span className="size-2.5 animate-pulse rounded-full bg-amber-500" aria-hidden="true" /> {L("Öğretmeninizin sınavı başlatması bekleniyor… Bu sayfa kendiliğinden güncellenir.", "Waiting for your teacher to start the exam… This page updates by itself.")}</p>
        ) : lobby.state === "scheduled" ? (
          <p className="font-bold">{L("Bu sınav henüz açılmadı.", "This exam is not open yet.")}{lobby.opensAt ? ` ${L("Açılış", "Opens")}: ${when(lobby.opensAt)}` : ""}</p>
        ) : (
          <p className="font-bold">{L("Bu sınav kapandı.", "This exam is closed.")}</p>
        )}
      </section>
    </main>
  );
}
