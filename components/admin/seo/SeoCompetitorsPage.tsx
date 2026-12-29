import Link from "next/link";
import { getCompetitorReport } from "@/server/services/seo/competitors.service";
import { AddCompetitorForm, ImportTopicsForm, RemoveCompetitor, SerpForm, ToggleCompetitor, TrackGapButton } from "./SeoCompetitorForms";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
const KIND: Record<string, [string, string]> = { OWN: ["Netfener", "Netfener"], COMPETITOR: ["Tanımlı rakip", "Known competitor"], GENERIC: ["Genel platform", "General platform"], CANDIDATE: ["Rakip adayı", "Possible competitor"] };

export async function SeoCompetitorsPage({ actorId }: { actorId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const r = await getCompetitorReport(actorId);
  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold">{L("Rakipler", "Competitors")}</h2>
      <p>
        {L("Rakip analizi yalnızca sizin girdiğiniz verilere dayanır (başlık, adres, arama sonucunda gördükleriniz). Araç rakip sitelerini taramaz, makale metni saklamaz ve hiçbir içeriği kopyalamaz; yalnızca stratejik karşılaştırma yapar. Eşleştirme sözcük örtüşmesidir (anlamsal değil) ve arama hacmi hakkında bilgi vermez.", "Competitor analysis relies only on data you enter (titles, addresses, what you saw in search results). The tool doesn’t crawl competitor sites, store article text or copy any content; it only makes a strategic comparison. Matching is word overlap (not semantic) and says nothing about search volume.")}
      </p>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("Rakip ekle", "Add a competitor")}>
        <h3 className="text-lg font-bold">{L("Rakip ekle", "Add a competitor")}</h3>
        <AddCompetitorForm />
      </section>
      <section className="space-y-3" aria-label={L("Rakipler", "Competitors")}>
        <h3 className="text-lg font-bold">{L("Tanımlı rakipler", "Known competitors")} ({r.competitors.length})</h3>
        {r.competitors.length ? (
          <ul className="space-y-3">
            {r.competitors.map((c) => (
              <li key={c.id} className="dashboard-panel space-y-3 p-5">
                <p className="font-bold">{c.name} · <span className="break-all font-normal">{c.domain}</span> {c.active ? "" : L("· pasif", "· inactive")}</p>
                {c.notes ? <p className="text-sm">{c.notes}</p> : null}
                <p className="text-sm">{L(`${c.topics} konu · ${c.serp} arama sonucu kaydı`, `${c.topics} topics · ${c.serp} search result records`)}</p>
                <ImportTopicsForm id={c.id} name={c.domain} />
                <div className="flex flex-wrap gap-4">
                  <ToggleCompetitor id={c.id} active={c.active} />
                  <RemoveCompetitor id={c.id} name={c.name} />
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="dashboard-panel p-5">{L("Henüz rakip yok.", "No competitors yet.")}</p>}
      </section>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("İçerik boşlukları", "Content gaps")}>
        <h3 className="text-lg font-bold">{L("İçerik boşlukları", "Content gaps")} ({r.gapTotal})</h3>
        <p className="text-sm">{L(`Rakiplerin işlediği ancak ${r.inventoryCount} sayfalık Netfener envanterinde yeterince karşılığı olmayan konular.`, `Topics competitors cover that have no good match in Netfener’s ${r.inventoryCount}-page inventory.`)} <Link href="/admin/seo/overview#envanter" className="underline">{L("Önce envanteri taratın", "Scan the inventory first")}</Link>. {L("Çok rakipte geçen konular üstte.", "Topics covered by many competitors come first.")}</p>
        {r.gaps.length ? (
          <ul className="space-y-3">
            {r.gaps.map((g) => (
              <li key={g.normalized} className="space-y-1">
                <p className="font-semibold">{g.title}</p>
                <p className="text-sm">{L(`${g.competitors.length} rakip`, `${g.competitors.length} competitors`)}: {g.competitors.join(", ")}{g.nearest ? L(` · en yakın sayfamız: ${g.nearest.title} (%${Math.round(g.nearest.coverage * 100)} örtüşme)`, ` · our nearest page: ${g.nearest.title} (${Math.round(g.nearest.coverage * 100)}% overlap)`) : L(" · benzer sayfamız yok", " · we have no similar page")}</p>
                {g.tracked ? <p className="text-sm">{L("Zaten anahtar kelime olarak takipte.", "Already tracked as a keyword.")}</p> : <TrackGapButton title={g.title} />}
              </li>
            ))}
          </ul>
        ) : <p>{r.competitors.some((c) => c.topics) ? L("Boşluk bulunamadı.", "No gaps found.") : L("Önce bir rakibin konularını içe aktarın.", "Import a competitor’s topics first.")}</p>}
      </section>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("SERP araştırması", "SERP research")}>
        <h3 className="text-lg font-bold">{L("Arama sonucu (SERP) kayıtları", "Search result (SERP) records")}</h3>
        <p className="text-sm">{L("Bir anahtar kelime için Google’da gördüğünüz ilk sonuçları sırayla girin. Hangi sitelerin tekrar tekrar çıktığı aşağıda özetlenir; tanımsız sık siteler “rakip adayı” olarak işaretlenir.", "Enter, in order, the first results you see on Google for a keyword. Which sites keep appearing is summed up below; frequent unknown sites are marked as “possible competitor”.")}</p>
        <SerpForm keywords={r.keywordChoices} />
        {r.serpSummary.length ? (
          <ul className="space-y-1">
            {r.serpSummary.map((d) => (
              <li key={d.domain}><strong className="break-all">{d.domain}</strong> · {L(KIND[d.kind][0], KIND[d.kind][1])} · {L(`${d.keywords} anahtar kelimede · en iyi sıra ${d.bestRank} · ortalama ${d.averageRank.toFixed(1)}`, `in ${d.keywords} keywords · best rank ${d.bestRank} · average ${d.averageRank.toFixed(1)}`)}</li>
            ))}
          </ul>
        ) : null}
        {r.serpKeywords.length ? (
          <details>
            <summary className="cursor-pointer font-bold">{L(`Kayıtlı sonuçlar (${r.serpKeywords.length} anahtar kelime)`, `Saved results (${r.serpKeywords.length} keywords)`)}</summary>
            <ul className="mt-2 space-y-2">
              {r.serpKeywords.map((k) => (
                <li key={k.id}><strong>{k.keyword}</strong><ol className="list-decimal pl-5 text-sm">{k.results.map((x) => <li key={x.rank}>{x.title} — {x.domain}</li>)}</ol></li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>
    </section>
  );
}
