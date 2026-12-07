import type { Metadata } from "next";
import { Clock, Sparkles } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ChoiceCard } from "@/components/ui/ChoiceCard";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { releasedCount } from "@/components/cambridge/LevelTests";

export const metadata: Metadata = {
  title: "ESOL: Cambridge English Sınavları",
  description: "Pre A1 Starters, A1 Movers, A2 Flyers, A2 Key (KET) ve B1 Preliminary (PET) için resimli deneme testleri. Seviyeni seç, testlere başla.",
  alternates: { canonical: "/esol" },
};

export default function EsolPage() {
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">ESOL · Cambridge English</p>
        <h1 className="page-title">Seviyeni seç</h1>
        <p className="page-copy">
          Young Learners (Starters, Movers, Flyers) ile A2 Key ve B1 Preliminary için gerçek sınav bölümlerini izleyen pratik testler. Bir seviyeye tıkla, o sınavın
          bütün testlerini gör.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Sparkles size={16} aria-hidden="true" /> Resimli görevler</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Clock size={16} aria-hidden="true" /> Gerçek süreler</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2">Şimdilik tüm testler ücretsiz</span>
        </div>
      </PageHero>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {LEVELS.map((lv) => (
          <ChoiceCard key={lv.id} href={`/esol/${lv.id}`} colour={lv.colour} badge={lv.e} title={lv.name} meta={`${lv.cefr} · ${lv.age} · ${releasedCount(lv.id)} test`} copy={lv.blurb} cta="Testleri gör" />
        ))}
      </div>

      <p className="mt-12 text-sm text-[color:var(--muted)]">
        Netfener’in kendi içeriğidir; Cambridge University Press &amp; Assessment ile bağlantılı değildir ve resmi sınav materyali değildir. Puan tahminleri yaklaşıktır.
      </p>
    </main>
  );
}
