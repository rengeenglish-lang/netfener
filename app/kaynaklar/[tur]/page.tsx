import { viewerExamAccess } from "@/server/services/exam-access";
import { canOpenExam } from "@/lib/exam-interests";
import { NetfenerEbooks } from "@/components/resources/NetfenerEbooks";
import { getAuthContext } from "@/server/auth/context";
import { getEbookOffers, getBundleOffers } from "@/server/services/ebooks.service";
import { EbookBundles } from "@/components/resources/EbookBundles";
import { BookCompanionTools, BookPlatformSteps } from "@/components/resources/BookPlatformExtras";
import { DenemeSetShowcase } from "@/components/resources/DenemeSetShowcase";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { RESOURCE_EXAMS, RESOURCE_TYPES } from "@/server/services/resources.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ tur: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { tur } = await params;
  const found = RESOURCE_TYPES.find((t) => t.slug === tur);
  return { title: found ? L(found.label, found.labelEn) : L("Kaynaklar", "Resources") };
}

export default async function ResourceTypePage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { tur } = await params;
  const type = RESOURCE_TYPES.find((t) => t.slug === tur);
  if (!type) notFound();
  const user = tur === "e-kitaplar" ? await getAuthContext() : null;
  const offers = tur === "e-kitaplar" ? await getEbookOffers(user?.id) : {};
  const bundles = tur === "e-kitaplar" || tur === "pdf-denemeler" ? await getBundleOffers() : {};
  const { allowed } = await viewerExamAccess();
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L(type.label, type.labelEn)}</p>
        <h1 className="page-title">{tur === "e-kitaplar" ? L("Yardımcı Kitaplar", "Helpful Books") : L("Hangi sınavın kaynaklarını arıyorsun?", "Which exam’s resources are you looking for?")}</h1>
        <p className="page-copy">{tur === "e-kitaplar" ? L("Netfener kitapları tek tek ya da set halinde. Her kitap dijital okunur ve yazdırmaya hazır PDF olarak iner; ikisi tek fiyat.", "Netfener books one by one or as a set. Every book reads digitally and downloads as a print-ready PDF, for one price.") : L(type.description, type.descriptionEn)}</p>
      </PageHero>
      {tur === "e-kitaplar" ? <BookPlatformSteps locale={locale} /> : null}
      {tur === "e-kitaplar" ? <NetfenerEbooks signedIn={Boolean(user)} offers={offers} /> : null}
      {tur === "e-kitaplar" ? <EbookBundles offers={bundles} signedIn={Boolean(user)} /> : null}
      {tur === "e-kitaplar" ? <BookCompanionTools locale={locale} /> : null}
      {tur === "pdf-denemeler" && canOpenExam(allowed, "yds") ? <DenemeSetShowcase offer={bundles["set-yds-10-deneme"]} /> : null}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {RESOURCE_EXAMS.filter((exam) => canOpenExam(allowed, exam.slug)).map((exam) => (
          <Link key={exam.slug} href={`/kaynaklar/${type.slug}/${exam.slug}`} className="panel text-lg font-extrabold transition hover:-translate-y-1 hover:border-[color:var(--brand)]">
            {L(exam.label, exam.labelEn)}
          </Link>
        ))}
      </div>
    </main>
  );
}

