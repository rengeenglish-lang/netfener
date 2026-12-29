import Link from "next/link";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { SOCIAL_LINKS } from "@/lib/social";
import { Logo } from "@/components/brand/Logo";
import { CookiePreferencesLink } from "@/components/consent/CookieBanner";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

// The legal texts themselves are in Turkish only (the binding version); the links are translated.
const LEGAL_LINKS = [
  { doc: "iade-politikasi", name: "İade Politikası", en: "Refund Policy" },
  { doc: "kullanim-kosullari", name: "Kullanım Koşulları", en: "Terms of Use" },
  { doc: "mesafeli-satis-sozlesmesi", name: "Mesafeli Satış Sözleşmesi", en: "Distance Sales Agreement" },
  { doc: "uyelik-sozlesmesi", name: "Üyelik Sözleşmesi", en: "Membership Agreement" },
  { doc: "gizlilik-sozlesmesi", name: "Gizlilik Politikası", en: "Privacy Policy" },
  { doc: "cerez-politikasi", name: "Çerez Politikası", en: "Cookie Policy" },
  { doc: "aydinlatma-metni", name: "Aydınlatma Metni", en: "Privacy Notice (KVKK)" },
  { doc: "acik-riza-metni", name: "Açık Rıza Metni", en: "Explicit Consent Text" },
  { doc: "speaking-club-katilim-kosullari", name: "Speaking Club Koşulları", en: "Speaking Club Terms" },
];

export async function Footer() {
  const locale = await getLocale();
  return (
    <footer className="border-t border-[color:var(--border)] bg-[color:var(--brand-strong)] text-white/80">
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 gap-8 px-4 py-14 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Logo size={36} tone="dark" />
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/55">
            {t(locale, "İngilizce sınav hazırlığın için konu anlatımları, çalışma paketleri ve kitaplar. Doğru kaynağı kendi temponda keşfet.", "Lessons, study packs and books for your English exam preparation. Find the right resource at your own pace.")}
          </p>

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/70">
            <li><Link href="/about" className="transition hover:text-white">{t(locale, "Hakkımızda", "About us")}</Link></li>
            <li><Link href="/yardim" className="transition hover:text-white">{t(locale, "Yardım Masası", "Help Desk")}</Link></li>
          </ul>

          <div className="mt-5 flex gap-3">
            <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" aria-label={t(locale, "Netfener Facebook sayfası", "Netfener on Facebook")} className="grid size-10 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" /></svg>
            </a>
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label={t(locale, "Netfener Instagram hesabı", "Netfener on Instagram")} className="grid size-10 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
            </a>
            <a href={SOCIAL_LINKS.telegramChannel} target="_blank" rel="noopener noreferrer" aria-label={t(locale, "Netfener Telegram kanalı", "Netfener Telegram channel")} className="grid size-10 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.4 4.6 2.9 11.7c-1.3.5-1.3 1.3-.2 1.6l4.7 1.5 1.8 5.5c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.2-2.1 4.6 3.4c.8.5 1.5.2 1.7-.8l3-14.1c.3-1.2-.4-1.7-1.1-1.5zM9 14.2l9.4-5.9c.4-.3.8-.1.5.2l-7.8 7-.3 3.2-1.8-4.5z" /></svg>
            </a>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/35">{t(locale, "İngilizce Sınavlar", "English Exams")}</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {PLATFORM_EXAMS.map((exam) => (
              <li key={exam.slug}><Link href={`/exams/${exam.slug}`} className="transition hover:text-white">{exam.name}</Link></li>
            ))}
            <li><Link href="/esol" className="transition hover:text-white">Cambridge (ESOL)</Link></li>
            <li><Link href="/ap" className="transition hover:text-white">AP &amp; Pre-AP</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/35">{t(locale, "Çalışma Alanları", "Study")}</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li><Link href="/konu-anlatim" className="transition hover:text-white">{t(locale, "Konu Anlatımları", "Lessons")}</Link></li>
            <li><Link href="/planlar" className="transition hover:text-white">{t(locale, "Planlar", "Plans")}</Link></li>
            <li><Link href="/kocluk" className="transition hover:text-white">{t(locale, "Ücretsiz Öğrenci Koçluğu", "Free Student Coaching")}</Link></li>
            <li><Link href="/denemeler" className="transition hover:text-white">{t(locale, "Deneme Sınavları", "Mock Exams")}</Link></li>
            <li><Link href="/group-lessons" className="transition hover:text-white">{t(locale, "Canlı Grup Dersleri", "Live Group Lessons")}</Link></li>
            <li><Link href="/kaynaklar/e-kitaplar" className="transition hover:text-white">{t(locale, "E-kitaplar", "E-books")}</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/35">{t(locale, "Faydalı Araçlar", "Useful Tools")}</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li><Link href="/sozluk" className="transition hover:text-white">{t(locale, "Netfener Sözlük", "Netfener Dictionary")}</Link></li>
            <li><Link href="/thesaurus" className="transition hover:text-white">Netfener Thesaurus</Link></li>
            <li><Link href="/tools/score-calculator" className="transition hover:text-white">{t(locale, "Puan Hesaplama", "Score Calculator")}</Link></li>
            <li><Link href="/tools/guidance" className="transition hover:text-white">{t(locale, "Rehberlik Aracı", "Guidance Tool")}</Link></li>
            <li><Link href="/tools/exam-calendar" className="transition hover:text-white">{t(locale, "ÖSYM Sınav Takvimi", "ÖSYM Exam Calendar")}</Link></li>
            <li><Link href="/tools/free-resources" className="transition hover:text-white">{t(locale, "Ücretsiz Kaynaklar", "Free Resources")}</Link></li>
            <li><Link href="/blog" className="transition hover:text-white">Blog</Link></li>
            <li><Link href="/ingilizce-pratik" className="transition hover:text-white">{t(locale, "İngilizce Pratik", "English Practice")}</Link></li>
            <li><Link href="/grammar" className="transition hover:text-white">{t(locale, "İngilizce Gramer", "English Grammar")}</Link></li>
          </ul>
        </div>
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/35">{t(locale, "Yasal", "Legal")}</p>
          <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-white/70 sm:grid-cols-2">
            {LEGAL_LINKS.map((legal) => (
              <li key={legal.doc}><Link href={`/legal/${legal.doc}`} className="transition hover:text-white">{t(locale, legal.name, legal.en)}</Link></li>
            ))}
            <li><CookiePreferencesLink className="text-left transition hover:text-white" /></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/35 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} Netfener. {t(locale, "Tüm hakları saklıdır.", "All rights reserved.")}
      </div>
    </footer>
  );
}
