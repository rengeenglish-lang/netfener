import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { dayKey } from "@/lib/engagement";
import { EXAM_KIND_LABEL, NEXT_CALENDAR_YEAR, examStatus, splitCalendar, type CalendarExam } from "@/content/exam-calendar";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "ÖSYM Sınav Takvimi", "ÖSYM Exam Calendar"),
  description: t(locale, "YDS, YÖKDİL ve e-YDS sınav, başvuru ve sonuç tarihleri tek takvimde.", "YDS, YÖKDİL and e-YDS exam, application and result dates in one calendar."),
};
}

// The upcoming/past split depends on today's date, so the page is rebuilt once an hour.
export const revalidate = 3600;

const formatters = { tr: new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" }), en: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }) };
type Locale = "tr" | "en";
const fmtFor = (locale: Locale) => (key?: string) => (key ? formatters[locale].format(new Date(`${key}T00:00:00Z`)) : "—");

function applicationCell(e: CalendarExam, locale: Locale) {
  const fmt = fmtFor(locale);
  if (!e.applicationStart && !e.applicationEnd) return "—";
  const range = e.applicationStart && e.applicationEnd ? `${fmt(e.applicationStart)} – ${fmt(e.applicationEnd)}` : fmt(e.applicationEnd ?? e.applicationStart);
  return e.lateApplication ? (
    <>
      {range}
      <span className="block text-xs text-[color:var(--muted)]">{locale === "en" ? "Late application" : "Geç başvuru"}: {fmt(e.lateApplication)}</span>
    </>
  ) : (
    range
  );
}

function CalendarTable({ exams, today, label, locale }: { exams: CalendarExam[]; today: string; label: string; locale: Locale }) {
  const fmt = fmtFor(locale);
  const L = (tr: string, en: string) => (locale === "en" ? en : tr);
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${label} — ${L("tabloyu yatay kaydırın", "scroll the table sideways")}`}>
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>{L("Sınav", "Exam")}</th>
            <th>{L("Başvuru", "Application")}</th>
            <th>{L("Sınav Tarihi", "Exam date")}</th>
            <th>{L("Sonuç", "Result")}</th>
            <th>{L("Durum", "Status")}</th>
          </tr>
        </thead>
        <tbody>
          {exams.map((e) => (
            <tr key={e.name}>
              <td className="font-bold text-[color:var(--foreground)]">
                {e.name}
                <span className="block text-xs font-normal text-[color:var(--muted)]">
                  {EXAM_KIND_LABEL[e.kind]}
                  {e.note ? ` · ${locale === "en" ? e.note.replace("Farsça", "Persian").replace("İngilizce", "English") : e.note}` : ""}
                </span>
              </td>
              <td>{applicationCell(e, locale)}</td>
              <td>{fmt(e.examDate)}</td>
              <td>{fmt(e.resultDate)}</td>
              <td>{examStatus(e, today, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ExamCalendarPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const today = dayKey(new Date());
  const { upcoming, past } = splitCalendar(today);

  return (
    <main className="inner-page mx-auto w-full max-w-[1000px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Faydalı Araçlar", "Useful Tools")}</p>
        <h1 className="page-title">{L("YDS, YÖKDİL ve e-YDS Takvimi", "YDS, YÖKDİL and e-YDS Calendar")}</h1>
        <p className="mt-3 text-[color:var(--muted)]">{L("Başvuru, sınav ve sonuç tarihleri tek tabloda. Kesin tarihler ve ücretler için her zaman ÖSYM duyurularını kontrol edin.", "Application, exam and result dates in one table. Always check ÖSYM’s announcements for exact dates and fees.")}</p>
      </PageHero>

      <section className="panel mt-8">
        <h2 className="text-xl font-bold">{L("Yaklaşan sınavlar", "Upcoming exams")}</h2>
        {upcoming.length ? <div className="mt-4"><CalendarTable exams={upcoming} today={today} label={L("Yaklaşan sınavlar", "Upcoming exams")} locale={locale} /></div> : <p className="mt-3 text-[color:var(--muted)]">{L("Bu yılın takvimindeki sınavların hepsi tamamlandı.", "All exams on this year’s calendar have taken place.")}</p>}
        <p className="mt-4 rounded-lg border border-[color:var(--border)] p-3 text-sm">
          {locale === "en" ? <><strong>{NEXT_CALENDAR_YEAR} calendar:</strong> ÖSYM usually publishes the {NEXT_CALENDAR_YEAR} exam calendar in November. We will add the dates here when it is out.</> : <><strong>{NEXT_CALENDAR_YEAR} takvimi:</strong> ÖSYM, {NEXT_CALENDAR_YEAR} sınav takvimini genellikle Kasım ayında yayımlar. Yayımlandığında tarihleri buraya ekleyeceğiz.</>}
        </p>
      </section>

      <section className="panel mt-6">
        <h2 className="text-xl font-bold">{L("Hangi sınav size uygun?", "Which exam suits you?")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><strong>YDS</strong> — {L("yılda iki kez kâğıt üzerinde yapılır. Akademik kadro, doçentlik, kamu yabancı dil tazminatı ve lisansüstü başvurularında kullanılır.", "held twice a year on paper. Used for academic posts, associate professorship, the public-sector language allowance and postgraduate applications.")}</li>
          <li><strong>e-YDS</strong> — {L("YDS ile aynı puan değerinde, bilgisayarda yapılır. Oturum sayısı fazladır ve sonuç genellikle aynı gün açıklanır; kontenjanlar hızlı dolabilir.", "worth the same score as YDS, taken on a computer. There are many sessions and results usually come out the same day; places can fill quickly.")}</li>
          <li><strong>YÖKDİL</strong> — {L("Fen, Sağlık ve Sosyal Bilimler alanlarında ayrı yapılır. Lisansüstü programlar ve akademik yükseltmeler için kullanılır.", "held separately for Science, Health and Social Sciences. Used for postgraduate programmes and academic promotions.")}</li>
          <li><strong>IELTS / TOEFL iBT</strong> — {L("ÖSYM sınavı değildir; yurt dışı başvuruları için tercih edilir. Yıl boyunca neredeyse her hafta oturum açılır, tarih ve merkezler için British Council / IDP (IELTS) ve ETS (TOEFL) sitelerine bakın.", "not ÖSYM exams; preferred for applications abroad. Sessions run almost every week of the year; for dates and centres see British Council / IDP (IELTS) and ETS (TOEFL).")}</li>
        </ul>
        <p className="mt-4 text-sm">
          {L("Resmi duyurular:", "Official announcements:")}{" "}
          <a href="https://www.osym.gov.tr" target="_blank" rel="noopener noreferrer" className="font-semibold underline">osym.gov.tr</a>{" · "}
          {L("Başvuru:", "Applications:")} <a href="https://ais.osym.gov.tr" target="_blank" rel="noopener noreferrer" className="font-semibold underline">ais.osym.gov.tr</a>
        </p>
      </section>

      {past.length ? (
        <details className="panel mt-6">
          <summary className="cursor-pointer text-xl font-bold">{L("Geçmiş sınavlar", "Past exams")} ({past.length})</summary>
          <div className="mt-4"><CalendarTable exams={past} today={today} label={L("Geçmiş sınavlar", "Past exams")} locale={locale} /></div>
        </details>
      ) : null}
    </main>
  );
}
