import type { Metadata } from "next";
import { Clock, Sparkles } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { EsolAddButton } from "@/components/esol/EsolAddButton";
import { getAuthContext } from "@/server/auth/context";
import { esolLevelsOf } from "@/server/services/esol.service";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { releasedCount } from "@/components/cambridge/LevelTests";

export const metadata: Metadata = {
  title: "ESOL: Cambridge English Sınavları",
  description: "Pre A1 Starters, A1 Movers, A2 Flyers, A2 Key (KET) ve B1 Preliminary (PET) için resimli deneme testleri. Seviyeni seç, testlere başla.",
  alternates: { canonical: "/esol" },
};

export default async function EsolPage() {
  const user = await getAuthContext();
  const added = new Set(user ? await esolLevelsOf(user.id) : []);
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">ESOL · Cambridge English</p>
        <h1 className="page-title">Seviyeni seç</h1>
        <p className="page-copy">
          Young Learners (Starters, Movers, Flyers) ile A2 Key ve B1 Preliminary için gerçek sınav bölümlerini izleyen pratik testler. Bir seviyenin bütün testlerini <strong>Ekle</strong> ile Çocuk Alanı’na ekle. Family / Friends ile birden fazla seviye (ör. Starters ve Movers) aynı hesapta takip edilebilir.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Sparkles size={16} aria-hidden="true" /> Resimli görevler</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Clock size={16} aria-hidden="true" /> Gerçek süreler</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2">Şimdilik tüm testler ücretsiz</span>
        </div>
      </PageHero>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {LEVELS.map((lv) => (
          <article key={lv.id} className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6" style={{ borderColor: `${lv.colour}55` }}>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl" style={{ background: `${lv.colour}22` }} aria-hidden="true">{lv.e}</span>
            <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]" lang="en">{lv.name}</h2>
            <p className="mt-1 text-sm font-bold" style={{ color: lv.colour }}>{lv.cefr} · {lv.age} · {releasedCount(lv.id)} test</p>
            <p className="mt-3 flex-1 text-sm leading-6 text-[color:var(--muted)]">{lv.blurb}</p>
            <div className="mt-5">
              <EsolAddButton level={lv.id} name={lv.name} colour={lv.colour} added={added.has(lv.id)} />
            </div>
          </article>
        ))}
      </div>

      <p className="mt-12 text-sm text-[color:var(--muted)]">
        Netfener’in kendi içeriğidir; Cambridge University Press &amp; Assessment ile bağlantılı değildir ve resmi sınav materyali değildir. Puan tahminleri yaklaşıktır.
      </p>
    </main>
  );
}
