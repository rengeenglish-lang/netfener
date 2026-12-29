import { isOwner } from "@/lib/roles";
import { ClusterForm } from "@/components/admin/seo/SeoPlanningForms";
import { getClusters, getPlanningChoices } from "@/server/services/seo/planning.service";
import Link from "next/link";
import { forbidden } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getTopicMap } from "@/server/services/seo/intelligence.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export default async function TopicMapPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const actor = await getAuthContext();
  if (!isOwner(actor?.role)) forbidden();
  const plan = await getClusters(actor.id);
  const choices = await getPlanningChoices(actor.id, plan.clusters.flatMap(c=>[c.pillarId,...c.supportingIds]));
  const map = await getTopicMap(actor.id);
  return <section className="max-w-4xl space-y-5">
    <h2 className="text-2xl font-bold">{L("Editoryal konu haritası", "Editorial topic map")}</h2>
    <p>{L("Anahtar kelimeler sınav, dil, pazar ve arama amacına göre gruplanır. Bunlar otomatik anlamsal kümeler veya ölçülmüş arama talebi değildir. Anahtar kelimeleri düzenleyerek haritayı güncelleyebilirsiniz.", "Keywords are grouped by exam, language, market and search intent. These are not automatic semantic clusters or measured search demand. Edit the keywords to update the map.")}</p>
    <Link className="ghost-button" href="/admin/seo/keywords">{L("Anahtar kelimeleri düzenle", "Edit keywords")}</Link>
    <section className="dashboard-panel space-y-4 p-5">
      <h3 className="text-xl font-bold">{L("Ana konu ve destekleyici sayfalar", "Pillar topic and supporting pages")}</h3>
      <p>{L("İlk 200 envanter kaydı ve mevcut seçimler gösterilir. Kaydetme kaynakları yeniden kontrol eder. Kümeler editoryal plandır; sayfalara otomatik bağlantı eklemez.", "The first 200 inventory records and the current choices are shown. Saving checks the sources again. Clusters are an editorial plan; they don’t add links to pages automatically.")}</p>
      {plan.status.filter(c=>c.invalidIds.length).map(c=><p role="alert" key={c.id}>{L("Bir kümede artık kullanılamayan hedefler var. Seçimleri güncelleyin.", "A cluster has targets that are no longer available. Update the choices.")}</p>)}
      <ClusterForm key={plan.revision} revision={plan.revision} clusters={plan.clusters} choices={choices}/>
    </section>
    {map.limited ? <p role="alert">{L("2.000 kayıt sınırı aşıldı; kısmi harita gösterilmiyor.", "The 2,000-record limit was exceeded; a partial map isn’t shown.")}</p> : null}
    {!map.groups.length && !map.limited ? <p>{L("Henüz etkin anahtar kelime yok. Bir anahtar kelime ekleyerek başlayın.", "No active keywords yet. Start by adding one.")}</p> : null}
    {map.groups.map(group => <section key={group.key} className="dashboard-panel space-y-3 p-5">
      <h3 className="font-bold break-words">{group.name}</h3>
      <p>{L(`${group.items.length} konu · ${group.items.filter(i => !i.articleDraft).length} brief bekliyor`, `${group.items.length} topics · ${group.items.filter(i => !i.articleDraft).length} waiting for a brief`)}</p>
      <ul className="space-y-2">{group.items.map(item => <li key={item.id} className="break-words">
        {item.articleDraft ? <Link className="underline focus-ring" href={`/admin/seo/studio/${item.articleDraft.id}`}>{item.keyword}</Link> : item.keyword}
        {" — "}{item.articleDraft ? item.articleDraft.post.status === "PUBLISHED" ? L("Yayında", "Published") : L("Taslak", "Draft") : L("Brief oluşturulmadı", "No brief yet")}
      </li>)}</ul>
    </section>)}
  </section>;
}
