import Link from "next/link";
import { getPerformanceReport, gscStatus, listSnapshots } from "@/server/services/seo/performance.service";
import { ACTION_LABELS, ACTION_LABELS_EN, KIND_LABELS, KIND_LABELS_EN, perfTextIn, type PerfRow, type SnapshotKind } from "@/lib/seo/performance";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { SearchDataForm } from "./SeoPerformanceForms";
const pctIn = (locale: Locale) => (n: number) => (locale === "en" ? `${(n * 100).toFixed(1)}%` : `%${(n * 100).toFixed(1)}`);
const fmtIn = (locale: Locale) => (n: number) => new Intl.NumberFormat(intlLocale(locale)).format(n);
const dateFmtIn = (locale: Locale) => (d: Date) => new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeZone: "UTC" }).format(d);
function RowLabel({ r }: { r: PerfRow }) {
  return <span className="break-all font-semibold">{r.query ? (r.page ? `${r.query} → ${r.page}` : r.query) : r.page}</span>;
}
function Empty({ locale }: { locale: Locale }) {
  return locale === "en" ? (
    <p className="dashboard-panel p-5">
      No Search Console data yet. Import a period on the <Link className="underline" href="/admin/seo/performance">Performance</Link> page; no data is made up.
    </p>
  ) : (
    <p className="dashboard-panel p-5">
      Henüz Search Console verisi yok. <Link className="underline" href="/admin/seo/performance">Performans</Link> sayfasından bir dönem içe aktarın; veri uydurulmaz.
    </p>
  );
}
export async function SeoPerformancePage({ actorId, view }: { actorId: string; view: "performance" | "quick-wins" | "refresh" }) {
  const report = await getPerformanceReport(actorId);
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const fmt = fmtIn(locale);
  const dateFmt = dateFmtIn(locale);
  const actions = locale === "en" ? ACTION_LABELS_EN : ACTION_LABELS;
  const kinds = locale === "en" ? KIND_LABELS_EN : KIND_LABELS;
  const tx = (s: string) => perfTextIn(locale, s);
  if (view === "quick-wins")
    return (
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">{L("Hızlı kazanımlar", "Quick wins")}</h2>
        <p>{L("Konum 5–20 arasında ve en az 100 gösterimi olan satırlar. Beklenen tıklama oranı bir editoryal tahmindir (konuma göre kaba tablo); Google verisi veya tahmin garantisi değildir.", "Rows at position 5–20 with at least 100 impressions. The expected click-through rate is an editorial estimate (a rough table by position), not Google data or a guaranteed forecast.")}</p>
        {!report.snapshot ? <Empty locale={locale} /> : (
          <>
            <WinTable locale={locale} title={L("Sayfalar", "Pages")} rows={report.pageQuickWins} />
            <WinTable
              locale={locale}
              title={report.queryQuickWinsSource === "PAGE_QUERIES" ? L("Sayfa + sorgu", "Page + query") : L("Sorgular", "Queries")}
              rows={report.queryQuickWins}
              empty={report.queryQuickWinsSource ? undefined : L("Sorgu verisi içe aktarılmadı.", "No query data imported.")}
            />
            <section className="dashboard-panel space-y-2 p-5">
              <h3 className="text-lg font-bold">{L("Takip edilmeyen sorgular", "Untracked queries")} ({report.untracked.length})</h3>
              {locale === "en" ? (
                <p className="text-sm">Queries with 100+ impressions that aren’t in your keyword list; they’re content-gap candidates. You can add them from <Link className="underline" href="/admin/seo/keywords">Keywords</Link>.</p>
              ) : (
                <p className="text-sm">100+ gösterimi olup anahtar kelime listenizde bulunmayanlar; içerik boşluğu adayıdır. <Link className="underline" href="/admin/seo/keywords">Anahtar kelimeler</Link>’den ekleyebilirsiniz.</p>
              )}
              <ul>{report.untracked.map((r) => <li key={r.query}>{r.query} · {fmt(r.impressions)} {L("gösterim", "impressions")} · {L("konum", "position")} {r.position.toFixed(1)}</li>)}</ul>
            </section>
          </>
        )}
      </section>
    );
  if (view === "refresh")
    return (
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">{L("İçerik yenileme", "Content refresh")}</h2>
        <p>{L("Düşüş, düşük TO, ikinci sayfa konumu, kısa metin ve iç bağlantı eksiği kurallarıyla üretilen öneriler. Yeniden yazma, birleştirme, CTA ve güncellik değerlendirmesi henüz yapılmaz (dönüşüm verisi ve anlamsal analiz gerekir).", "Suggestions from rules for decline, low CTR, page-two position, short text and missing internal links. Rewrite, merge, CTA and freshness checks aren’t done yet (they need conversion data and semantic analysis).")}</p>
        {!report.snapshot ? <Empty locale={locale} /> : report.recommendations.length ? (
          <ul className="space-y-3">
            {report.recommendations.map((r) => (
              <li key={r.page} className="dashboard-panel space-y-2 p-5">
                <p className="break-all font-bold">{r.page}</p>
                <p>{r.actions.map((a) => actions[a]).join(" · ")}</p>
                <ul className="list-disc pl-5 text-sm">{r.reasons.map((x) => <li key={x}>{tx(x)}</li>)}</ul>
                {r.draftId ? <Link className="ghost-button" href={`/admin/seo/studio/${r.draftId}`}>{L("Makale stüdyosunda aç", "Open in the article studio")}</Link> : null}
              </li>
            ))}
          </ul>
        ) : <p className="dashboard-panel p-5">{L("Yeterli veriye dayalı bir öneri yok", "No suggestion backed by enough data")}: {actions.NO_ACTION}.</p>}
      </section>
    );
  const snapshots = await listSnapshots(actorId);
  const gsc = gscStatus();
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">{L("Performans", "Performance")}</h2>
      <p>{L("Search Console verisi anlık görüntü olarak saklanır; sıralama garantisi veya canlı veri değildir. Gösterim/tıklama yalnızca içe aktardığınız dönemleri kapsar.", "Search Console data is stored as snapshots; it isn’t a ranking guarantee or live data. Impressions and clicks only cover the periods you imported.")}</p>
      {report.snapshot && report.period ? (
        <section className="dashboard-panel space-y-2 p-5" aria-label={L("Son dönem", "Latest period")}>
          <h3 className="text-lg font-bold">{L("Son sayfa verisi", "Latest page data")}: {report.period.start} – {report.period.end}</h3>
          <p>{fmt(report.totals.clicks)} {L("tıklama", "clicks")} · {fmt(report.totals.impressions)} {L("gösterim", "impressions")} · {fmt(report.pageCount)} {L("sayfa", "pages")}</p>
          {report.decayAvailable ? null : <p>{L("Düşüş analizi için hemen önceki eşit uzunlukta bir dönemin anlık görüntüsü gerekir; küçük veri kümelerinde uyarı üretilmez.", "Decline analysis needs a snapshot of the equal-length period just before; small data sets don’t raise alerts.")}</p>}
        </section>
      ) : <Empty locale={locale} />}
      {report.decay.length ? (
        <section className="dashboard-panel space-y-3 p-5" aria-label={L("İçerik düşüşü", "Content decline")}>
          <h3 className="text-lg font-bold">{L("Düşen sayfalar", "Declining pages")} ({report.decay.length})</h3>
          <ul className="space-y-2">
            {report.decay.map((d) => (
              <li key={d.page}>
                <strong>{d.severity === "HIGH" ? L("Yüksek", "High") : L("Orta", "Medium")}</strong> · <span className="break-all">{d.page}</span>
                <ul className="list-disc pl-5 text-sm">{d.signals.map((s) => <li key={s}>{tx(s)}</li>)}</ul>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="dashboard-panel space-y-3 p-5">
        <h3 className="text-lg font-bold">{L("Search Console’dan çek", "Pull from Search Console")}</h3>
        <p>{gsc.configured ? L("Servis hesabı tanımlı. Veri genellikle 2–3 gün gecikmeli olur.", "Service account set. Data usually lags 2–3 days.") : L("Bağlı değil. Sunucu ortamında GSC_SERVICE_ACCOUNT_JSON ve GSC_SITE_URL tanımlandığında etkinleşir; hesabın e-postası Search Console mülkünde kullanıcı olarak eklenmelidir.", "Not connected. It turns on when GSC_SERVICE_ACCOUNT_JSON and GSC_SITE_URL are set on the server; the account’s email must be added as a user on the Search Console property.")}</p>
        <SearchDataForm mode="sync" gscConfigured={gsc.configured} />
      </section>
      <section className="dashboard-panel space-y-3 p-5">
        <h3 className="text-lg font-bold">{L("CSV içe aktar", "Import CSV")}</h3>
        <p>{L("Search Console → Performans → Dışa aktar. İlk sütun sayfa/sorgu, ardından tıklama, gösterim, TO, konum. Aynı tür ve dönem yeniden aktarılırsa öncekinin yerini alır.", "Search Console → Performance → Export. First column page/query, then clicks, impressions, CTR, position. Importing the same type and period again replaces the earlier one.")}</p>
        <SearchDataForm mode="csv" gscConfigured={gsc.configured} />
      </section>
      <section className="dashboard-panel space-y-2 p-5" aria-label={L("Anlık görüntüler", "Snapshots")}>
        <h3 className="text-lg font-bold">{L("Anlık görüntüler", "Snapshots")}</h3>
        {snapshots.length ? (
          <ul>
            {snapshots.map((s) => (
              <li key={s.id}>{kinds[s.kind as SnapshotKind] ?? s.kind} · {dateFmt(s.periodStart)} – {dateFmt(s.periodEnd)} · {fmt(s.rowCount)} {L("satır", "rows")}{s.droppedRows ? L(` (${s.droppedRows} atlandı)`, ` (${s.droppedRows} skipped)`) : ""} · {s.source === "CSV" ? "CSV" : "API"}</li>
            ))}
          </ul>
        ) : <p>{L("Kayıt yok.", "None yet.")}</p>}
      </section>
    </section>
  );
}
function WinTable({ locale, title, rows, empty }: { locale: Locale; title: string; rows: (PerfRow & { action: keyof typeof ACTION_LABELS; reason: string })[]; empty?: string }) {
  const L = (tr: string, en: string) => t(locale, tr, en);
  const fmt = fmtIn(locale);
  const pct = pctIn(locale);
  const actions = locale === "en" ? ACTION_LABELS_EN : ACTION_LABELS;
  return (
    <section className="dashboard-panel space-y-3 p-5" aria-label={title}>
      <h3 className="text-lg font-bold">{title} ({rows.length})</h3>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.page + r.query}>
              <RowLabel r={r} />
              <p className="text-sm">{L("Konum", "Position")} {r.position.toFixed(1)} · {fmt(r.impressions)} {L("gösterim", "impressions")} · {fmt(r.clicks)} {L("tıklama", "clicks")} · {L("TO", "CTR")} {pct(r.ctr)}</p>
              <p className="text-sm"><strong>{actions[r.action]}:</strong> {perfTextIn(locale, r.reason)}</p>
            </li>
          ))}
        </ul>
      ) : <p>{empty ?? L("Eşiği geçen satır yok.", "No rows pass the threshold.")}</p>}
    </section>
  );
}
