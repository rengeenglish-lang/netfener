import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator, Clock, NotebookPen } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getAccommodation, mockForStudent } from "@/server/services/ap.service";
import { startAttemptAction } from "@/app/actions/ap";
import { ApPracticeNotice, FlashMessage } from "@/components/ap/ApNotice";
import { AP_HOME } from "@/lib/ap";
import { DeviceCheck } from "@/components/ap/DeviceCheck";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP denemesi", "AP Mock") };
}

/** The pre-exam screen: sections, timing, tools and the rules, then "Başla". */
export default async function ApMockIntroPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [{ id }, { hata }] = await Promise.all([params, searchParams]);
  const user = await getAuthContext();
  if (!user) return null;
  const [mock, accommodation] = await Promise.all([mockForStudent(user, id), getAccommodation(user.id)]);
  if (!mock) notFound();
  const extra = accommodation?.extraTimePercent ?? 0;
  const mins = (m: number) => Math.round(m * (1 + extra / 100));
  return (
    <main lang={locale} className="mx-auto max-w-3xl space-y-6">
      <Link href={AP_HOME} className="text-sm font-bold underline">{L("← AP denemelerim", "← My AP mocks")}</Link>
      <section className="dashboard-panel">
        <p className="eyebrow">{mock.subject.name}</p>
        <h1 className="page-title mt-2">{mock.title}</h1>
        {mock.description ? <p className="page-copy mt-2 whitespace-pre-line">{mock.description}</p> : null}
        <ApPracticeNotice className="mt-3" />
        <ol className="mt-5 space-y-2">
          {mock.sections.map((s, i) => (
            <li key={i} className="rounded-xl border border-[color:var(--border)] p-3">
              <p className="flex items-center justify-between gap-3 font-bold"><span>{i + 1}. {s.title}</span><span className="flex items-center gap-1 text-sm text-[color:var(--muted)]"><Clock size={14} aria-hidden="true" /> {mins(s.minutes)} {L("dk", "min")}</span></p>
              {s.directions ? <p className="mt-1 whitespace-pre-line text-sm text-[color:var(--muted)]">{s.directions}</p> : null}
            </li>
          ))}
        </ol>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-[color:var(--muted)]">
          <li>{L(`Toplam süre ${mins(mock.timeLimitMinutes)} dakika; her bölümün kendi süresi var. Sayaç sunucumuzda çalışır; sayfayı yenilerseniz kaldığınız yerden devam edersiniz.`, `Total time ${mins(mock.timeLimitMinutes)} minutes; each section has its own time. The timer runs on our server, so if you refresh the page you continue where you left off.`)}</li>
          <li>{L("Bir bölümü bitirdiğinizde ya da süresi dolduğunda o bölüm kilitlenir. Bölümler arasında mola ekranı çıkar.", "When you finish a section or its time runs out, that section locks. A break screen appears between sections.")}</li>
          <li>{L("Cevaplarınız birkaç saniyede bir kaydedilir. Bağlantınız koparsa tarayıcınızda saklanır ve tekrar çevrimiçi olunca gönderilir.", "Your answers save every few seconds. If your connection drops, they are kept in your browser and sent when you are back online.")}</li>
          <li>{L("Süre dolunca deneme otomatik gönderilir. Gönderdikten sonra cevaplar değiştirilemez.", "When the time runs out, the mock is submitted automatically. After you submit, answers cannot be changed.")}</li>
          <li>{L("Sınav sekmesinden ayrılmanız kaydedilir (yalnızca öğretmeninizin bilgisi için).", "Leaving the exam tab is recorded (for your teacher’s information only).")}</li>
        </ul>
        {accommodation ? (
          <p className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">
            {L("Onaylı düzenlemeleriniz", "Your approved accommodations")}: {[extra ? L(`+%${extra} ek süre (yukarıdaki sürelere dahil)`, `+${extra}% extra time (already included in the times above)`) : null, accommodation.textToSpeech ? L("sesli okuma", "read aloud") : null].filter(Boolean).join(", ")}.
          </p>
        ) : null}
        {mock.calculator || mock.scratchNotes ? (
          <p className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            {mock.calculator ? <span className="flex items-center gap-1.5"><Calculator size={16} aria-hidden="true" /> {L("Hesap makinesi var", "Calculator available")}</span> : null}
            {mock.scratchNotes ? <span className="flex items-center gap-1.5"><NotebookPen size={16} aria-hidden="true" /> {L("Karalama notları var", "Scratch notes available")}</span> : null}
          </p>
        ) : null}
        <div className="mt-5"><FlashMessage error={hata} /></div>
        <form action={startAttemptAction.bind(null, mock.id)} className="mt-5 flex flex-wrap items-center gap-4">
          <button type="submit" className="primary-button">{L("Başla", "Start")}</button>
          <DeviceCheck />
          <Link href="/ap/preview" className="text-sm font-bold underline">{L("Önce test önizlemesini deneyin", "Try the test preview first")}</Link>
        </form>
      </section>
    </main>
  );
}
