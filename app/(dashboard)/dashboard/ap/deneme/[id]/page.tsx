import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator, Clock, NotebookPen } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { mockForStudent } from "@/server/services/ap.service";
import { startAttemptAction } from "@/app/actions/ap";
import { ApPracticeNotice, FlashMessage } from "@/components/ap/ApNotice";
import { AP_HOME } from "@/lib/ap";

export const metadata: Metadata = { title: "AP Denemesi" };

/** The pre-exam screen: sections, timing, tools and the rules, then "Başla". */
export default async function ApMockIntroPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hata?: string }> }) {
  const [{ id }, { hata }] = await Promise.all([params, searchParams]);
  const user = await getAuthContext();
  if (!user) return null;
  const mock = await mockForStudent(user, id);
  if (!mock) notFound();
  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href={AP_HOME} className="text-sm font-bold underline">← AP denemelerim</Link>
      <section className="dashboard-panel">
        <p className="eyebrow">{mock.subject.name}</p>
        <h1 className="page-title mt-2">{mock.title}</h1>
        {mock.description ? <p className="page-copy mt-2 whitespace-pre-line">{mock.description}</p> : null}
        <ApPracticeNotice className="mt-3" />
        <ol className="mt-5 space-y-2">
          {mock.sections.map((s, i) => (
            <li key={i} className="rounded-xl border border-[color:var(--border)] p-3">
              <p className="flex items-center justify-between gap-3 font-bold"><span>{i + 1}. {s.title}</span><span className="flex items-center gap-1 text-sm text-[color:var(--muted)]"><Clock size={14} aria-hidden="true" /> {s.minutes} dk</span></p>
              {s.directions ? <p className="mt-1 whitespace-pre-line text-sm text-[color:var(--muted)]">{s.directions}</p> : null}
            </li>
          ))}
        </ol>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-[color:var(--muted)]">
          <li>Toplam süre {mock.timeLimitMinutes} dakika; her bölümün kendi süresi var. Süre sunucuda tutulur; sayfayı yenilersen kaldığın yerden devam edersin.</li>
          <li>Bir bölümü bitirdiğinde ya da süresi dolduğunda o bölüm kilitlenir; bölümler arasında mola ekranı açılır.</li>
          <li>Cevapların birkaç saniyede bir kaydedilir. İnternet giderse cevapların tarayıcında tutulur ve bağlantı gelince gönderilir.</li>
          <li>Süre dolunca deneme kendiliğinden teslim edilir. Teslim ettikten sonra cevaplar değiştirilemez.</li>
          <li>Sekme değiştirmen kaydedilir (yalnızca öğretmenine bilgi olarak).</li>
        </ul>
        {mock.calculator || mock.scratchNotes ? (
          <p className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            {mock.calculator ? <span className="flex items-center gap-1.5"><Calculator size={16} aria-hidden="true" /> Hesap makinesi açık</span> : null}
            {mock.scratchNotes ? <span className="flex items-center gap-1.5"><NotebookPen size={16} aria-hidden="true" /> Karalama notları açık</span> : null}
          </p>
        ) : null}
        <div className="mt-5"><FlashMessage error={hata} /></div>
        <form action={startAttemptAction.bind(null, mock.id)} className="mt-5">
          <button type="submit" className="primary-button">Başla</button>
        </form>
      </section>
    </main>
  );
}
