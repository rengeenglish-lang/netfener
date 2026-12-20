import { isOwner } from "@/lib/roles";
import { SeoKeywordsPage } from "@/components/admin/seo/SeoKeywordsPage";
import { SeoAutomationPage } from "@/components/admin/seo/SeoAutomationPage";
import { SeoCompetitorsPage } from "@/components/admin/seo/SeoCompetitorsPage";
import { SeoConversionsPage } from "@/components/admin/seo/SeoConversionsPage";
import { SeoCalendarPage } from "@/components/admin/seo/SeoCalendarPage";
import { SeoPerformancePage } from "@/components/admin/seo/SeoPerformancePage";
import { SeoStudioPage } from "@/components/admin/seo/SeoStudioPage";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import {
  getSeoOverview,
  getSeoAttention,
  listSeoInventory,
  listSeoActivity,
} from "@/server/services/seo/dashboard.service";
import { readGscConfig } from "@/lib/seo/gsc";
import { SeoSettingsForm } from "@/components/admin/seo/SeoSettingsForm";
import { SeoControls } from "@/components/admin/seo/SeoControls";
import { ACCESS_LABELS, ACCESS_LABELS_EN } from "@/lib/seo/inventory";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { PROMPT_VERSION, SEO_PROMPTS } from "@/lib/seo/prompts";
const dateIn = (locale: Locale) => (value: Date) =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  }).format(value);
async function Pagination({
  page,
  count,
  section,
  q = "",
}: {
  page: number;
  count: number;
  section: string;
  q?: string;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pages = Math.max(1, Math.ceil(count / 30));
  return (
    <nav aria-label={L("Sayfalar", "Pages")} className="flex flex-wrap items-center gap-4">
      <span>
        {L(`${count} kayıt · Sayfa ${page} / ${pages}`, `${count} records · Page ${page} of ${pages}`)}
      </span>
      {page > 1 ? (
        <Link
          className="ghost-button"
          href={`/admin/seo/${section}?page=${page - 1}&q=${encodeURIComponent(q)}`}
        >
          {L("Önceki", "Previous")}
        </Link>
      ) : null}
      {page < pages ? (
        <Link
          className="ghost-button"
          href={`/admin/seo/${section}?page=${page + 1}&q=${encodeURIComponent(q)}`}
        >
          {L("Sonraki", "Next")}
        </Link>
      ) : null}
    </nav>
  );
}
// "Şimdi bir iş çalıştır" runs one Claude generation inside this route (about a minute).
export const maxDuration = 300;

export default async function SeoSection({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ page?: string; q?: string; archived?: string; days?: string }>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const date = dateIn(locale);
  const actor = await getAuthContext();
  if (!actor || !isOwner(actor.role)) forbidden();
  const { section } = await params;
  const query = await searchParams;
  if (section === "performance" || section === "refresh" || section === "quick-wins")
    return <SeoPerformancePage actorId={actor.id} view={section} />;
  if (section === "conversions") return <SeoConversionsPage actorId={actor.id} days={query.days} />;
  if (section === "automation") return <SeoAutomationPage actorId={actor.id} />;
  if (section === "competitors") return <SeoCompetitorsPage actorId={actor.id} />;
  if (section === "calendar") return <SeoCalendarPage actorId={actor.id} />;
  if (section === "studio")
    return <SeoStudioPage actorId={actor.id} page={query.page} />;
  if (["keywords", "opportunities"].includes(section))
    return (
      <SeoKeywordsPage
        actorId={actor.id}
        opportunities={section === "opportunities"}
        query={query}
      />
    );
  if (section === "inventory") {
    const { items, count, page, q } = await listSeoInventory(actor.id, query);
    return (
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">{L("Mevcut içerik envanteri", "Current content inventory")}</h2>
        <p className="text-sm">
          {L("Veritabanı içeriği ve doğrulanmış araç rotaları. Bu sayı Google tarafından dizine eklenmiş sayfa sayısı değildir. Konu kayıtları ders gövdelerini içermez; bağlantılar yalnızca kaynak metindeki açık bağlantılardan çıkarılır.", "Database content and verified tool routes. This is not the number of pages Google has indexed. Topic records don’t include lesson bodies; links are taken only from explicit links in the source text.")}
        </p>
        <SeoControls kind="refresh" />
        <form className="flex flex-wrap gap-2">
          <label className="flex-1">
            {L("Başlık veya URL", "Title or URL")}
            <input
              name="q"
              defaultValue={q}
              maxLength={100}
              className="mt-1 w-full rounded-lg border border-[color:var(--border)] p-3 focus-ring"
            />
          </label>
          <button className="secondary-button self-end">{L("Ara", "Search")}</button>
        </form>
        {items.length ? (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="dashboard-panel space-y-2 p-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-bold">{item.title}</h3>
                  <span className="text-xs">
                    {item.sourceType} ·{" "}
                    {item.publication === "DRAFT" ? L("Taslak", "Draft") : L("Yayında", "Published")}
                  </span>
                </div>
                {item.publication === "DRAFT" ? (
                  <p className="break-all text-sm">
                    {item.url} {L("(halka açık değil)", "(not public)")}
                  </p>
                ) : (
                  <Link
                    className="block break-all text-sm underline focus-ring"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.url} ↗
                  </Link>
                )}
                <p className="text-sm">
                  {(locale === "en" ? ACCESS_LABELS_EN : ACCESS_LABELS)[item.access] ?? item.access} ·{" "}
                  {item.examSlug ?? L("Genel", "General")} · {L("Dil", "Language")}:{" "}
                  {item.languageCode ?? L("Kaynakta tanımlanmamış", "Not set in the source")}
                </p>
                <p className="text-xs text-[color:var(--muted)]">
                  {L("Tarama", "Scanned")}: {date(item.scannedAt)}
                  {item.sourceUpdatedAt
                    ? L(` · Kaynak güncelleme: ${date(item.sourceUpdatedAt)}`, ` · Source updated: ${date(item.sourceUpdatedAt)}`)
                    : ""}
                </p>
                <details>
                  <summary className="cursor-pointer text-sm font-semibold">
                    {L("SEO alanları ve kaynak bağlantıları", "SEO fields and source links")}
                  </summary>
                  <dl className="mt-3 grid gap-2 text-sm">
                    <div>
                      <dt className="font-bold">{L("SEO başlığı", "SEO title")}</dt>
                      <dd>
                        {item.seoTitle || L("Kaynakta ayrı SEO başlığı yok", "No separate SEO title in the source")}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold">{L("SEO açıklaması", "SEO description")}</dt>
                      <dd>
                        {item.seoDescription ||
                          L("Kaynakta ayrı SEO açıklaması yok", "No separate SEO description in the source")}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold">{L("Konu", "Topic")}</dt>
                      <dd>{item.topic || L("Tanımlanmamış", "Not set")}</dd>
                    </div>
                  </dl>
                  <ul className="mt-3 space-y-1 text-sm">
                    {Array.isArray(item.internalLinks) &&
                    item.internalLinks.length ? (
                      (
                        item.internalLinks as { url: string; anchor: string }[]
                      ).map((link) => (
                        <li key={link.url}>
                          <span>{link.anchor || L("Bağlantı", "Link")}</span> →{" "}
                          <span className="break-all">{link.url}</span>
                        </li>
                      ))
                    ) : (
                      <li>
                        {L("Kaynak metinde açık iç bağlantı bulunamadı. Site genelindeki bağlantılar ayrıca taranmadı.", "No explicit internal links found in the source text. Site-wide links were not scanned separately.")}
                      </li>
                    )}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className="dashboard-panel p-6">
            {L("Kayıt bulunamadı. İlk kurulum için envanteri tarayın veya aramayı temizleyin.", "No records found. Scan the inventory for the first setup, or clear the search.")}
          </p>
        )}
        <Pagination page={page} count={count} section={section} q={q} />
      </section>
    );
  }
  if (section === "activity") {
    const { items, count, page } = await listSeoActivity(actor.id, query.page);
    const labels: Record<string, string> = {
      LINKS_APPROVED: L("İç bağlantılar onaylandı", "Internal links approved"),
      CLUSTERS_SAVED: L("Konu kümeleri kaydedildi", "Topic clusters saved"),
      BRAND_SAVED: L("Marka profili kaydedildi", "Brand profile saved"),
      KEYWORD_SAVED: L("Anahtar kelime kaydedildi", "Keyword saved"),
      DRAFT_CREATED: L("Makale çalışma alanı oluşturuldu", "Article workspace created"),
      BRIEF_SAVED: L("Brief kaydedildi", "Brief saved"),
      DRAFT_SAVED: L("Makale taslağı kaydedildi", "Article draft saved"),
      DRAFT_REVIEWED: L("Editör incelemesi kaydedildi", "Editor review saved"),
      SETTINGS_SAVED: L("Ayarlar kaydedildi", "Settings saved"),
      INVENTORY_REFRESHED: L("Envanter tarandı", "Inventory scanned"),
      AUTOPILOT_PAUSED: L("Autopilot duraklatıldı", "Autopilot paused"),
      DRAFT_APPROVED: L("Yayın için onaylandı", "Approved for publishing"),
      APPROVAL_REVOKED: L("Yayın onayı geri alındı", "Publishing approval withdrawn"),
      DRAFT_SCHEDULED: L("Yayın zamanlandı", "Publishing scheduled"),
      SCHEDULE_CANCELLED: L("Zamanlama iptal edildi", "Schedule cancelled"),
      SCHEDULE_FAILED: L("Zamanlanmış yayın durduruldu", "Scheduled publishing stopped"),
      ARTICLE_PUBLISHED: L("Makale yayınlandı", "Article published"),
      ARTICLE_UNPUBLISHED: L("Makale yayından kaldırıldı", "Article unpublished"),
      VERSION_RESTORED: L("Sürüm geri yüklendi", "Version restored"),
      EMERGENCY_STOP: L("ACİL DURDURMA etkinleştirildi", "EMERGENCY STOP turned on"),
      EMERGENCY_RESUME: L("Otomasyon devam ettirildi", "Automation resumed"),
      AUTOMATION_CHANGED: L("Otomasyon ayarı değişti", "Automation setting changed"),
      JOB_FAILED: L("Arka plan işi başarısız", "Background job failed"),
      JOB_RETRY_SCHEDULED: L("Arka plan işi yeniden denenecek", "Background job will be retried"),
      JOB_RETRIED: L("İş yeniden sıraya alındı", "Job queued again"),
      JOB_CANCELLED: L("İş iptal edildi", "Job cancelled"),
      COMPETITOR_SAVED: L("Rakip kaydedildi", "Competitor saved"),
      COMPETITOR_REMOVED: L("Rakip silindi", "Competitor removed"),
      COMPETITOR_TOPICS_IMPORTED: L("Rakip konuları içe aktarıldı", "Competitor topics imported"),
      SERP_SAVED: L("SERP sonuçları kaydedildi", "SERP results saved"),
      SEARCH_SNAPSHOT_SAVED: L("Search Console anlık görüntüsü kaydedildi", "Search Console snapshot saved"),
    };
    return (
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">{L("İşlem geçmişi", "Activity log")}</h2>
        {items.length ? (
          <ol className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="dashboard-panel p-5">
                <strong>{labels[item.action] ?? item.action}</strong>
                <p className="text-sm">
                  {item.actor?.name ?? L("Silinmiş yönetici hesabı", "Deleted admin account")} ·{" "}
                  {date(item.createdAt)}
                </p>
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer">
                    {L("İşlem ayrıntıları", "Details")}
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap break-all">
                    {JSON.stringify(item.details, null, 2)}
                  </pre>
                </details>
              </li>
            ))}
          </ol>
        ) : (
          <p className="dashboard-panel p-6">
            {L("Henüz SEO işlemi yok. Ayarları kaydettiğinizde veya envanteri taradığınızda burada görünür.", "No SEO activity yet. It appears here once you save settings or scan the inventory.")}
          </p>
        )}
        <Pagination page={page} count={count} section={section} />
      </section>
    );
  }
  if (!["overview", "settings"].includes(section)) notFound();
  const overview = await getSeoOverview(actor.id);
  const gscConnected = readGscConfig() !== null;
  if (section === "settings")
    return (
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">{L("SEO ayarları", "SEO settings")}</h2>
        <SeoSettingsForm initial={overview.settings} exams={overview.exams} />
        <div className="dashboard-panel space-y-2 p-5">
          <h3 className="font-bold">{L("Entegrasyon durumu", "Integration status")}</h3>
          <p>
            Search Console: {gscConnected ? L("API bağlı", "API connected") : L("API bağlı değil (CSV içe aktarma kullanılabilir)", "API not connected (CSV import is available)")}.{" "}
            {L("Dönüşüm ölçümü çerezsizdir ve sunucuda yapılır; görsel sağlayıcısı henüz yok.", "Conversion tracking is cookieless and done on the server; there is no image provider yet.")}
          </p>
          <p>{L("İstem sürümü", "Prompt version")}: {PROMPT_VERSION}</p>
          <p className="break-words text-sm">
            {Object.keys(SEO_PROMPTS).join(" · ")}
          </p>
        </div>
      </section>
    );
  const attention = await getSeoAttention(actor.id);
  const st = attention.studio;
  const todo: { text: string; href: string; urgent?: boolean }[] = [
    st.parked > 0 && { text: L(`${st.parked} planlanmış yayın durduruldu — nedenini görün`, `${st.parked} scheduled post(s) stopped — see why`), href: "/admin/seo/calendar", urgent: true },
    st.approved > 0 && { text: L(`${st.approved} yazı yayın için onaylı; yayınlayın veya zamanlayın`, `${st.approved} post(s) approved; publish or schedule them`), href: "/admin/seo/studio" },
    st.reviewed > 0 && { text: L(`${st.reviewed} yazı incelendi; yayın onayı bekliyor`, `${st.reviewed} post(s) reviewed; waiting for publishing approval`), href: "/admin/seo/studio" },
    st.writing > 0 && { text: L(`${st.writing} yazı taslağı düzenleniyor veya inceleme bekliyor`, `${st.writing} draft(s) being edited or waiting for review`), href: "/admin/seo/studio" },
    st.needsBrief > 0 && { text: L(`${st.needsBrief} makalenin briefi tamamlanmadı`, `${st.needsBrief} article(s) without a finished brief`), href: "/admin/seo/studio" },
    overview.missingBlogMetadata > 0 && { text: L(`${overview.missingBlogMetadata} yayındaki blog yazısında SEO başlığı/açıklaması eksik`, `${overview.missingBlogMetadata} published blog post(s) missing an SEO title/description`), href: "/admin/blog" },
    overview.inventoryCount === 0 && { text: L("İçerik envanteri henüz taranmadı (öneriler buna dayanır)", "The content inventory hasn’t been scanned yet (suggestions rely on it)"), href: "/admin/seo/overview#envanter" },
    !attention.search.period && { text: attention.search.connected ? L("Search Console verisi henüz çekilmedi", "No Search Console data fetched yet") : L("Search Console bağlı değil; CSV ile veri aktarabilirsiniz", "Search Console isn’t connected; you can import data by CSV"), href: "/admin/seo/performance" },
    attention.keywords === 0 && { text: L("Henüz anahtar kelime yok — yazıya buradan başlanır", "No keywords yet — writing starts here"), href: "/admin/seo/keywords" },
  ].filter((t): t is { text: string; href: string; urgent?: boolean } => Boolean(t));
  const tasks = [
    [L("Yeni makale başlat", "Start a new article"), L("Anahtar kelime seç → brief oluştur", "Pick a keyword → create a brief"), "/admin/seo/keywords"],
    [L("Yazıyı yayınla veya zamanla", "Publish or schedule a post"), L("İncele, onayla, yayınla", "Review, approve, publish"), "/admin/seo/studio"],
    [L("Yayın takvimini gör", "See the publishing calendar"), L("Onaylı, zamanlanan, yayındaki yazılar", "Approved, scheduled and published posts"), "/admin/seo/calendar"],
    [L("Search Console verisi ekle", "Add Search Console data"), L("API ile çek veya CSV içe aktar", "Fetch by API or import a CSV"), "/admin/seo/performance"],
    [L("Hızlı kazanımları bul", "Find quick wins"), L("Küçük değişiklikle tıklama artışı", "More clicks from small changes"), "/admin/seo/quick-wins"],
    [L("Eski yazıları iyileştir", "Improve older posts"), L("Düşen ve yenilenmesi gereken sayfalar", "Pages that are falling and need a refresh"), "/admin/seo/refresh"],
  ];
  const d = (v: Date) => new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeZone: "UTC" }).format(v);
  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold">{L("Başlangıç", "Start")}</h2>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("Sıradaki işler", "Next up")}>
        <h3 className="text-lg font-bold">{L("Sıradaki işler", "Next up")}</h3>
        {todo.length ? (
          <ul className="space-y-2">
            {todo.map((t) => (
              <li key={t.text}>
                <Link href={t.href} className="underline">{t.text}</Link>
                {t.urgent ? <strong> · {L("önemli", "important")}</strong> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p>{L("Bekleyen iş yok.", "Nothing waiting.")}</p>
        )}
      </section>
      <section aria-label={L("Ne yapmak istiyorsun?", "What do you want to do?")} className="space-y-3">
        <h3 className="text-lg font-bold">{L("Ne yapmak istiyorsun?", "What do you want to do?")}</h3>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tasks.map(([title, hint, href]) => (
            <li key={href}>
              <Link href={href} className="dashboard-panel block h-full p-4 hover:shadow-md">
                <span className="font-bold">{title}</span>
                <span className="mt-1 block text-sm text-[color:var(--muted)]">{hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("Makale hattı", "Article pipeline")}>
        <h3 className="text-lg font-bold">{L("Makale hattı", "Article pipeline")}</h3>
        <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            [L("Brief bekliyor", "Needs a brief"), st.needsBrief],
            [L("Yazılıyor", "Writing"), st.writing],
            [L("İncelendi", "Reviewed"), st.reviewed],
            [L("Onaylı", "Approved"), st.approved],
            [L("Zamanlandı", "Scheduled"), st.scheduled],
            [L("Yayında", "Published"), st.published],
          ].map(([label, n]) => (
            <li key={label}>
              <p className="text-2xl font-bold">{n}</p>
              <p className="text-sm text-[color:var(--muted)]">{label}</p>
            </li>
          ))}
        </ol>
        <Link href="/admin/seo/studio" className="underline">{L("Makale stüdyosunu aç", "Open the article studio")}</Link>
      </section>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("Arama verileri", "Search data")}>
        <h3 className="text-lg font-bold">{L("Arama verileri (Search Console)", "Search data (Search Console)")}</h3>
        <p className="text-sm">
          {attention.search.connected ? L("API bağlı.", "API connected.") : L("API bağlı değil (CSV ile veri aktarılabilir).", "API not connected (data can be imported by CSV).")}{" "}
          {L("Veriler yalnızca içe aktarılan dönemleri kapsar; canlı veri değildir.", "Data covers only the imported periods; it is not live.")}
        </p>
        {attention.search.period ? (
          <dl className="grid gap-3 sm:grid-cols-4">
            <div><dt className="text-sm">{L("Dönem", "Period")}</dt><dd className="font-semibold">{d(attention.search.period.start)} – {d(attention.search.period.end)}</dd></div>
            <div><dt className="text-sm">{L("Tıklama", "Clicks")}</dt><dd className="font-semibold">{attention.search.clicks}</dd></div>
            <div><dt className="text-sm">{L("Gösterim", "Impressions")}</dt><dd className="font-semibold">{attention.search.impressions}</dd></div>
            <div><dt className="text-sm">{L("Sayfa", "Pages")}</dt><dd className="font-semibold">{attention.search.pages}</dd></div>
          </dl>
        ) : (
          <p className="text-sm">{L("Henüz veri aktarılmadı.", "No data imported yet.")}</p>
        )}
        <p className="text-sm">{L("Hangi yazı kayıt ve satış getiriyor?", "Which posts bring sign-ups and sales?")} <Link href="/admin/seo/conversions" className="underline">{L("Dönüşümler", "Conversions")}</Link> {L("sayfasına bakın.", "page.")}</p>
        <Link href="/admin/seo/performance" className="underline">{L("Performans sayfasını aç", "Open the performance page")}</Link>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [L("Envanterdeki içerik", "Content in the inventory"), overview.inventoryCount],
          [L("Yayındaki blog yazısı", "Published blog posts"), overview.publishedPosts],
          [L("Mevcut blog taslağı", "Blog drafts"), overview.draftPosts],
          [L("SEO alanı eksik yayındaki blog", "Published posts missing SEO fields"), overview.missingBlogMetadata],
        ].map(([label, value]) => (
          <div key={label} className="dashboard-panel p-5">
            <p className="text-sm text-[color:var(--muted)]">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <details id="envanter" className="dashboard-panel p-5" open={overview.inventoryCount === 0}>
        <summary className="cursor-pointer text-lg font-bold">{L("İçerik envanteri ve kurulum", "Content inventory and setup")}</summary>
        <div className="mt-4 space-y-3">
          <p>
            <Link href="/admin/seo/settings" className="underline">{L("Etkin sınavları, dil ve pazarları seçin", "Choose the active exams, language and markets")}</Link>{L("; ardından envanteri tarayın. Tarama yalnızca kaynak veriyi okur.", "; then scan the inventory. Scanning only reads the source data.")}
          </p>
          <SeoControls kind="refresh" />
          <p className="text-sm">
            {L("Son tarama", "Last scan")}: {overview.lastRefresh ? date(overview.lastRefresh.createdAt) : L("Henüz çalıştırılmadı", "Not run yet")} · {L("Artık kaynakta bulunmayan kayıt", "Records no longer in the source")}: {overview.unavailable}
          </p>
          <p className="text-sm">
            {L("Etkin sınavlar", "Active exams")}: {overview.exams.map((e) => e.name).join(", ") || L("Henüz yok", "None yet")}. {L("YDT gibi koçluk seçenekleri otomatik olarak sınav kataloğuna eklenmez.", "Coaching options such as YDT are not added to the exam catalogue automatically.")}
          </p>
          <Link className="underline" href="/admin/blog">{L("Mevcut blog yönetimini aç", "Open blog management")}</Link>
        </div>
      </details>
    </section>
  );
}
