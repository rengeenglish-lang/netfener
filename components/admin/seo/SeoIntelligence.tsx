import Link from "next/link";
import { getDraftIntelligence } from "@/server/services/seo/intelligence.service";
import { ACCESS_LABELS, ACCESS_LABELS_EN } from "@/lib/seo/inventory";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export async function SeoIntelligence({ actorId, id }: { actorId: string; id: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const report = await getDraftIntelligence(actorId, id);
  if (!report) return null;
  const sections = [{ title: L("İlgili öğrenme sayfaları", "Related learning pages"), rows: report.links }, { title: L("İlgili ürün ve programlar", "Related products and programmes"), rows: report.products }];
  return <section className="dashboard-panel space-y-4 p-5" aria-label={L("İçerik bağlantı önerileri", "Content link suggestions")}>
    <h3 className="text-lg font-bold">{L("İçerik bağlantı önerileri", "Content link suggestions")}</h3>
    <p className="text-sm">{L("Başlık kelimeleri ve sınav eşleşmesine dayalı editör önerileri. Anlamsal analiz veya Google sıralama verisi değildir. Kaynak sayfayı inceleyip uygun bağlantıyı briefte seçin. Metne otomatik bağlantı eklenmez.", "Editor suggestions based on title words and exam match. This is not semantic analysis or Google ranking data. Look at the source page and choose a suitable link in the brief. No links are added to the text automatically.")}</p>
    <p className="text-sm">{L("Envanter", "Inventory")}: {report.scannedAt?.toISOString().slice(0, 10) ?? L("Henüz taranmadı", "Not scanned yet")}. <Link className="underline" href="/admin/seo/inventory">{L("Envanteri güncelle", "Update the inventory")}</Link></p>
    {report.limited ? <p role="alert">{L("2.000 kayıt sınırı aşıldı; eksik öneri sunulmadı.", "The 2,000-record limit was exceeded; incomplete suggestions are not shown.")}</p> : null}
    {report.overlaps.length ? <div className="rounded-lg border border-[color:var(--border)] p-3">
      <h4 className="font-bold">{L("Olası konu çakışması", "Possible topic overlap")}</h4>
      <p className="text-sm">{L("Yeni yazı yerine mevcut içeriği geliştirmeyi veya briefin özgün katkısını netleştirmeyi değerlendirin.", "Consider improving the existing content instead of a new post, or making the brief’s original contribution clearer.")}</p>
      <ul>{report.overlaps.map(i => <li key={i.id}><Link className="underline" href={i.url}>{i.title}</Link> — {L("ortak kelimeler", "shared words")}: {i.matched.join(", ")}</li>)}</ul>
    </div> : <p>{L("Envanterde belirgin başlık çakışması bulunmadı; bu özgünlük garantisi değildir.", "No clear title overlap found in the inventory; this doesn’t guarantee originality.")}</p>}
    {sections.map(({title, rows}) => <div key={title}>
      <h4 className="font-bold">{title}</h4>
      {rows.length ? <ul className="mt-2 space-y-3">{rows.map(i => <li key={i.id} className="rounded-lg border border-[color:var(--border)] p-3 break-words">
        <Link href={i.url} className="font-semibold underline focus-ring">{i.title}</Link>
        <p className="text-sm">{(locale === "en" ? ACCESS_LABELS_EN : ACCESS_LABELS)[i.access] ?? i.access}</p>
        <p className="text-sm">{i.sameExam ? L("Aynı sınav. ", "Same exam. ") : ""}{i.matched.length ? L(`Ortak kelimeler: ${i.matched.join(", ")}`, `Shared words: ${i.matched.join(", ")}`) : L("Başlık kelime eşleşmesi yok; uygunluğu kontrol edin.", "No title words match; check it fits.")}</p>
        {!i.languageCode ? <p className="text-sm">{L("Kaynak dili tanımlanmamış; dili doğrulayın.", "The source language isn’t set; check the language.")}</p> : null}
      </li>)}</ul> : <p className="text-sm">{L("Uygun kayıt bulunamadı. Envanteri ve anahtar kelimenin sınavını kontrol edin.", "No suitable records found. Check the inventory and the keyword’s exam.")}</p>}
    </div>)}
  </section>;
}
