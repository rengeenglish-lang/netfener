import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { getAuthContext } from "@/server/auth/context";
import { savedTestRefs } from "@/server/services/saved-tests.service";
import { LevelTests } from "@/components/cambridge/LevelTests";

type Props = { params: Promise<{ level: string }> };

const findLevel = (id: string) => LEVELS.find((l) => l.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lv = findLevel((await params).level);
  if (!lv) return { title: "Seviye bulunamadı" };
  return { title: `${lv.name} deneme testleri`, description: lv.blurb, alternates: { canonical: `/esol/${lv.id}` } };
}

export default async function EsolLevelPage({ params }: Props) {
  const lv = findLevel((await params).level);
  if (!lv) notFound();
  const user = await getAuthContext();
  const saved = await savedTestRefs(user?.id);
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/esol" className="ghost-button -ml-4">← ESOL seviyeleri</Link>
      <LevelTests lv={lv} saved={saved} signedIn={Boolean(user)} />
      <p className="mt-12 text-sm text-[color:var(--muted)]">
        Netfener’in kendi içeriğidir; Cambridge University Press &amp; Assessment ile bağlantılı değildir ve resmi sınav materyali değildir. Puan tahminleri yaklaşıktır.
      </p>
    </main>
  );
}
