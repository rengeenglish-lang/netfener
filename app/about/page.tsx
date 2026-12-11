import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Users, Compass } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: t(await getLocale(), "Hakkımızda", "About us") };
}

export default async function AboutPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <main className="inner-page mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">NETFENER</p>
        <h1 className="page-title">
          {L("Büyük hedeflere,", "Big goals,")}
          <br />
          {L("düzenli küçük adımlarla.", "in steady small steps.")}
        </h1>
        <p className="page-copy">
          {L(
            "İngilizce sınav hazırlığında kendi yolunu oluştur. Konu anlatımları, kitaplar, çalışma paketleri ve canlı grup dersleriyle ihtiyacın olan desteği seç.",
            "Make your own path in English exam preparation. Choose the support you need from lessons, books, study packs and live group lessons.",
          )}
        </p>
      </PageHero>
      <div className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: Compass,
            title: L("Hedefinden başla", "Start from your goal"),
            copy: L("IELTS, TOEFL, PTE, YDS ve YÖKDİL için kaynakları sınavına göre keşfet.", "Explore resources for IELTS, TOEFL, PTE, YDS and YÖKDİL by your exam."),
          },
          {
            icon: BookOpen,
            title: L("Sana uygun kaynağı seç", "Choose the resource that suits you"),
            copy: L("İçeriği, formatı ve kapsamı incele; ihtiyacın olan kaynağı ayrı olarak al.", "Check the content, format and scope, and get just the resource you need."),
          },
          {
            icon: Users,
            title: L("Birlikte ilerle", "Progress together"),
            copy: L("Canlı grup derslerinin programını inceleyerek çalışma düzenine uygun grubu seç.", "Look through the live group lesson schedules and pick the group that fits your routine."),
          },
        ].map(({ icon: Icon, title, copy }) => (
          <section key={title} className="panel">
            <div className="learning-icon mb-5">
              <Icon aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-[color:var(--muted)]">
              {copy}
            </p>
          </section>
        ))}
      </div>
      <section className="learning-welcome mt-8">
        <div>
          <h2 className="text-2xl font-extrabold">
            {L("Önce dene, sonra seç.", "Try first, then choose.")}
          </h2>
          <p className="mt-3 text-sm leading-7 text-blue-100">
            {L("Konu anlatımlarını ve tanıtım alıştırmalarını keşfederek başlayabilirsin.", "You can start by exploring the lessons and sample exercises.")}
          </p>
        </div>
        <Link href="/#sample" className="primary-button shrink-0">
          {L("Örnek içeriği dene", "Try sample content")}
        </Link>
      </section>
    </main>
  );
}
