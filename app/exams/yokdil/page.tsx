import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { db } from "@/server/db";
import { EXAM_META } from "@/lib/exam-types";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { TRACK_LABELS, TRACK_LABELS_EN, YOKDIL_CODES, subsiteHref, featureGradient } from "@/lib/exam-subsite";
import { ExamFrame } from "@/components/exams/subsite/ExamFrame";
import { SubsiteHeader } from "@/components/exams/subsite/SubsiteUi";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "YÖKDİL Hazırlık", "YÖKDİL Preparation"),
    description: t(locale, "YÖKDİL Sosyal, Sağlık ve Fen Bilimleri için alanına özel konu anlatımı, pratik sorular ve deneme sınavları.", "Lessons, practice questions and mock exams for each YÖKDİL field: Social, Health and Natural Sciences."),
    alternates: { canonical: "/exams/yokdil" },
  };
}

/** YÖKDİL is one subsite with three tracks; this hub only asks which track to open. */
export default async function YokdilHubPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const branches = await db.examType.findMany({ where: { code: { in: [...YOKDIL_CODES] }, active: true }, orderBy: { displayOrder: "asc" } });
  const color = PLATFORM_EXAMS.find((e) => e.slug === "yokdil")?.color ?? "#5b4fe0";
  return (
    <ExamFrame slug="yokdil">
        <SubsiteHeader eyebrow="YÖKDİL" title={L("Alanını seç", "Choose your field")} copy={L("YÖKDİL’in üç alanı ayrı terminoloji ve metin türleri kullanır. Alanını seç; konular, pratik ve denemeler yalnızca o alana göre gelsin.", "YÖKDİL’s three fields use different terminology and text types. Choose your field, so that topics, practice and mocks follow it.")} />
        <ul className="grid gap-3 sm:grid-cols-3">
          {branches.map((b) => {
            const c = EXAM_META[b.code]?.solid ?? color;
            return (
              <li key={b.id}>
                <Link href={subsiteHref(b.slug)} className="group flex h-full min-h-44 flex-col justify-between rounded-2xl p-6 text-white shadow-[0_18px_36px_-22px_rgb(0_0_0/.6)] transition hover:-translate-y-0.5" style={{ background: featureGradient(c) }}>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[.14em] text-white/75">YÖKDİL</p>
                    <h2 className="mt-1 text-xl font-extrabold">{(locale === "en" ? TRACK_LABELS_EN : TRACK_LABELS)[b.code as keyof typeof TRACK_LABELS]}</h2>
                    {b.shortDescription && locale !== "en" ? <p className="mt-1.5 text-sm leading-6 text-white/85">{b.shortDescription}</p> : null}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold">{L("Bu alanla çalış", "Study this field")} <ArrowRight size={15} aria-hidden="true" className="transition group-hover:translate-x-1" /></span>
                </Link>
              </li>
            );
          })}
        </ul>
    </ExamFrame>
  );
}
