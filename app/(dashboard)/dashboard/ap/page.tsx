import type { Metadata } from "next";
import Link from "next/link";
import { Bell, BookOpen, Clock, Plus, X } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { apStanding, listMocksForStudent, listSubjects, myApSubjectIds, myAttempts } from "@/server/services/ap.service";
import { removeApExamAction } from "@/app/actions/ap";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { AP_CATALOG, AP_HOME, parseSections } from "@/lib/ap";
import { CHOOSE_PLAN_HREF } from "@/server/services/plan-choice.service";
import { NOTIFICATIONS_HREF } from "@/lib/student-nav";

export const metadata: Metadata = { title: "AP Denemelerim" };

const STATUS = { IN_PROGRESS: "Devam ediyor", SUBMITTED: "Değerlendiriliyor", MARKED: "Değerlendirildi" } as const;
const date = (d: Date | null) => (d ? d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", year: "numeric" }) : "");

export default async function ApHomePage() {
  const user = await getAuthContext();
  if (!user) return null;
  const [subjects, mine, mocks, attempts, standing] = await Promise.all([listSubjects(), myApSubjectIds(user.id), listMocksForStudent(user), myAttempts(user), apStanding(user)]);
  const added = subjects.filter((s) => mine.includes(s.id));
  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow">AP</p>
        <h1 className="page-title mt-2">AP denemelerim</h1>
        <p className="page-copy mt-2">Eklediğin derslerin denemeleri burada. Teslim ettiğin denemeyi öğretmenin değerlendirir; sonuç hazır olunca bildirim ve e-posta alırsın.</p>
        <ApPracticeNotice className="mt-3" />
        {standing.apOnly ? (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Şu an yalnızca AP denemelerini görüyorsun. Netfener&rsquo;in diğer içerikleri için <Link href={CHOOSE_PLAN_HREF} className="font-bold underline">bir plan seç</Link> (Ücretsiz plan da olur).
          </p>
        ) : null}
      </section>

      <section className="dashboard-panel" aria-labelledby="ap-subjects">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ap-subjects" className="text-lg font-black">AP derslerim</h2>
          <Link href={AP_CATALOG} className="ghost-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> Ders ekle</Link>
        </div>
        {added.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {added.map((s) => (
              <li key={s.id} className="flex items-center gap-1 rounded-full border border-[color:var(--border)] py-1 pl-4 pr-1 text-sm font-bold">
                {s.name}
                <form action={removeApExamAction.bind(null, s.id)}>
                  <button type="submit" aria-label={`${s.name} dersini kaldır`} className="rounded-full p-1.5 text-[color:var(--muted)] hover:bg-slate-100"><X size={14} aria-hidden="true" /></button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">Henüz ders eklemedin. <Link href={AP_CATALOG} className="font-bold underline">AP derslerine göz at</Link>.</p>
        )}
      </section>

      <section className="dashboard-panel" aria-labelledby="ap-mocks">
        <h2 id="ap-mocks" className="text-lg font-black">AP denemeleri</h2>
        {mocks.length ? (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {mocks.map((m) => (
              <li key={m.id} className="rounded-2xl border border-[color:var(--border)] p-4">
                <p className="text-xs font-bold text-[color:var(--muted)]">{m.subject.name}</p>
                <h3 className="mt-1 font-black">{m.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-[color:var(--muted)]"><Clock size={14} aria-hidden="true" /> {m.timeLimitMinutes} dk · {parseSections(m.sections).length} bölüm · {m._count.questions} soru</p>
                <Link href={`${AP_HOME}/deneme/${m.id}`} className="primary-button mt-3 inline-flex text-xs">Denemeye git</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{added.length ? "Eklediğin dersler için yayında deneme yok; yakında eklenecek." : "Ders ekleyince denemeleri burada görürsün."}</p>
        )}
      </section>

      <section className="dashboard-panel" aria-labelledby="ap-results">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ap-results" className="text-lg font-black">Sonuçlarım</h2>
          <div className="flex gap-2">
            <Link href={`${AP_HOME}/materyaller`} className="ghost-button inline-flex items-center gap-1.5 text-xs"><BookOpen size={14} aria-hidden="true" /> Materyaller</Link>
            <Link href={NOTIFICATIONS_HREF} className="ghost-button inline-flex items-center gap-1.5 text-xs"><Bell size={14} aria-hidden="true" /> Bildirimler</Link>
          </div>
        </div>
        {attempts.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Deneme</th><th>Tarih</th><th>Durum</th><th>Puan</th><th /></tr></thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id} className="border-t border-[color:var(--border)]">
                    <td className="py-2.5"><span className="font-bold">{a.mockTitle}</span><span className="block text-xs text-[color:var(--muted)]">{a.subjectName}</span></td>
                    <td>{date(a.submittedAt ?? a.startedAt)}</td>
                    <td>{STATUS[a.status]}</td>
                    <td>{a.score !== null ? `${a.score} / ${a.maxScore}` : "—"}</td>
                    <td className="text-right">
                      {a.status === "IN_PROGRESS" ? <Link href={`/ap/sinav/${a.id}`} className="font-bold underline">Devam et</Link> : <Link href={`${AP_HOME}/sonuc/${a.id}`} className="font-bold underline">Aç</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">Henüz deneme çözmedin.</p>
        )}
      </section>
    </main>
  );
}
