import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { getAuthContext } from "@/server/auth/context";
import { addedEsolLevelsOf } from "@/server/services/esol.service";
import { LevelTests } from "@/components/cambridge/LevelTests";
import { t } from "@/lib/i18n";
import { LEVEL_EN } from "@/content/cambridge-tests/registry";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ level: string }> };

const findLevel = (id: string) => LEVELS.find((l) => l.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const lv = findLevel((await params).level);
  if (!lv) return { title: L("Seviye bulunamadı", "Level not found") };
  return { title: L(`${lv.name} deneme testleri`, `${lv.name} practice tests`), description: locale === "en" ? LEVEL_EN[lv.id].blurb : lv.blurb, alternates: { canonical: `/esol/${lv.id}` } };
}

export default async function EsolLevelPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const lv = findLevel((await params).level);
  if (!lv) notFound();
  const user = await getAuthContext();
  const added = user ? (await addedEsolLevelsOf(user.id)).includes(lv.id) : false;
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/esol" className="ghost-button -ml-4">← ESOL seviyeleri</Link>
      <LevelTests lv={lv} added={added} />
      <p className="mt-12 text-sm text-[color:var(--muted)]">
        {L("Netfener’in kendi içeriğidir; Cambridge University Press &amp; Assessment ile bağlantılı değildir ve resmi sınav materyali değildir. Puan tahminleri yaklaşıktır.", "This is Netfener’s own content; it is not affiliated with Cambridge University Press &amp; Assessment and is not official exam material. Score estimates are approximate.")}
      </p>
    </main>
  );
}
