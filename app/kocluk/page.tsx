import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookMarked, CalendarCheck, CheckCircle2, ClipboardCheck, FileText, NotebookPen, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { getAuthContext } from "@/server/auth/context";
import { PATHWAYS, PATHWAY_CODES } from "@/lib/coaching/exams";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "Ücretsiz İngilizce Öğrenci Koçluğu", "Free English Student Coaching"),
  description: t(locale, "Sınav hedefine uygun çalışma planını oluştur, ne çalışacağını bil ve ilerlemeni düzenli olarak takip et. IELTS, TOEFL, PTE, YDS, YÖKDİL ve YDT için ücretsiz.", "Build a study plan for your exam goal, know what to study and track your progress regularly. Free for IELTS, TOEFL, PTE, YDS, YÖKDİL and YDT."),
};
}

const steps = (L: (tr: string, en: string) => string) => [
  { icon: ClipboardCheck, title: L("Hedefini belirle", "Set your goal"), text: L("Sınavını, hedef puanını, sınav tarihini ve haftada ne kadar çalışabileceğini birkaç soruda gir. İstersen ücretsiz seviye tespit sınavıyla başla.", "Enter your exam, target score, exam date and how much you can study each week in a few questions. Start with the free level test if you like.") },
  { icon: CalendarCheck, title: L("Haftalık planını al", "Get your weekly plan"), text: L("Plan, sitedeki konu anlatımlarına, pratik sorularına ve deneme sınavlarına bağlanır; yeni konu, tekrar ve pratik dengelenir. Görevleri dilediğin gibi düzenle.", "The plan links to the site’s lessons, practice questions and mock exams, balancing new topics, review and practice. Edit the tasks as you like.") },
  { icon: BookMarked, title: L("Her gün ne çalışacağını bil", "Know what to study each day"), text: L("Bugünkü görevlerin, tekrar zamanı gelen kelimeler ve hata defterin tek ekranda. Yoğun bir günde planı tek dokunuşla hafiflet.", "Today’s tasks, words due for review and your mistake notebook on one screen. Lighten the plan with one tap on a busy day.") },
  { icon: FileText, title: L("İlerlemeni takip et", "Track your progress"), text: L("Beceri ve soru tipine göre doğruluk, deneme sonuçları, haftalık ve aylık raporlar — yalnızca gerçek çalışma verilerinden.", "Accuracy by skill and question type, mock results, weekly and monthly reports — only from your real study data.") },
];

export default async function CoachingLandingPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  const cta = user ? "/dashboard/kocluk" : "/register?next=%2Fdashboard%2Fkocluk";
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("ÜCRETSİZ · TÜM ÖĞRENCİLER İÇİN", "FREE · FOR ALL STUDENTS")}</p>
        <h1 className="page-title">{L("Ücretsiz İngilizce Öğrenci Koçluğu", "Free English Student Coaching")}</h1>
        <p className="page-copy">{L("Sınav hedefine uygun çalışma planını oluştur, ne çalışacağını bil ve ilerlemeni düzenli olarak takip et.", "Build a study plan for your exam goal, know what to study and track your progress regularly.")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={cta} className="primary-button">
            {user ? L("Koçluğuma git", "Go to my coaching") : L("Ücretsiz başla", "Start free")} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          {!user ? <Link href="/sign-in?next=%2Fdashboard%2Fkocluk" className="secondary-button">{L("Giriş yap", "Sign in")}</Link> : null}
        </div>
      </PageHero>

      <section aria-labelledby="exams-title">
        <h2 id="exams-title" className="section-title">{L("Hangi sınavlar için?", "Which exams?")}</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PATHWAY_CODES.map((code) => (
            <li key={code} className="dashboard-panel">
              <p className="text-lg font-extrabold">{PATHWAYS[code].name}</p>
              <p className="mt-1 text-sm text-[color:var(--muted)]">{PATHWAYS[code].versions.map((v) => (locale === "en" ? v.name.en : v.name.tr)).join(" · ")}</p>
              <p className="mt-2 text-xs font-bold text-[color:var(--muted)]">{locale === "en" ? PATHWAYS[code].overall.label.en : PATHWAYS[code].overall.label.tr}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-title" className="mt-12">
        <h2 id="how-title" className="section-title">{L("Nasıl çalışır?", "How does it work?")}</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-2">
          {steps(L).map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="dashboard-panel flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color:var(--brand-soft)] text-[color:var(--accent)]"><Icon size={22} aria-hidden="true" /></span>
              <span>
                <strong className="block">{i + 1}. {title}</strong>
                <span className="mt-1 block text-sm leading-6 text-[color:var(--muted)]">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="included-title" className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="dashboard-panel">
          <h2 id="included-title" className="section-title !text-xl">{L("Koçlukta neler var?", "What’s in coaching?")}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {(locale === "en" ? ["A weekly plan and daily tasks for your exam", "Spaced vocabulary review", "A personal mistake notebook and planned retries", "Weekly reviews and plan suggestions (nothing changes without your approval)", "On-site reminders — you control how often, quiet hours and pausing", "Printable weekly and monthly reports"] : ["Sınava özel haftalık plan ve günlük görevler", "Aralıklı kelime tekrarı", "Kişisel hata defteri ve planlı yeniden deneme", "Haftalık değerlendirme ve plan önerileri (onayın olmadan değişmez)", "Site içi hatırlatmalar — sıklık, sessiz saatler ve duraklatma senin elinde", "Yazdırılabilir haftalık ve aylık raporlar"]).map((x) => (
              <li key={x} className="flex items-start gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" /> {x}</li>
            ))}
          </ul>
        </div>
        <div className="dashboard-panel">
          <h2 className="section-title flex items-center gap-2 !text-xl"><ShieldCheck size={22} aria-hidden="true" /> {L("Şeffaflık ve gizlilik", "Transparency and privacy")}</h2>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-[color:var(--muted)]">
            <li>{L("Koçluk otomatik, kural tabanlı bir sistemdir; öğretmen değerlendirmesi değildir ve yalnızca İngilizce öğrenimi ile sınav hazırlığını kapsar.", "Coaching is an automatic, rule-based system; it is not a teacher’s assessment and covers only English learning and exam preparation.")}</li>
            <li>{L("Tahmini seviye ve puanlar sitedeki alıştırmalardan hesaplanır; resmî sınav sonucu değildir ve sonuç garantisi verilmez.", "Estimated levels and scores are worked out from the site’s exercises; they are not official exam results and no result is guaranteed.")}</li>
            <li>{L("Bilgilerin yalnızca sana görünür; sıralama veya herkese açık tablo yoktur. Koçluğu istediğin an kapatabilir, koçluk verilerini silebilirsin.", "Your information is visible only to you; there are no rankings or public tables. You can turn coaching off at any time and delete your coaching data.")}</li>
            <li>{L("18 yaşından küçük öğrenciler için veli onayı istenir.", "Students under 18 need a parent’s consent.")} <Link href="/legal/aydinlatma-metni" className="font-bold underline">{L("Aydınlatma Metni", "Privacy Notice")}</Link></li>
          </ul>
          <p className="mt-4 flex items-center gap-2 text-sm font-bold"><NotebookPen size={16} aria-hidden="true" /> {L("Koçluk ücretsizdir; plan, erişimin olan içeriklere ve ücretsiz etkinliklere göre hazırlanır.", "Coaching is free; your plan is built from the content you can access and free activities.")}</p>
        </div>
      </section>
    </main>
  );
}
