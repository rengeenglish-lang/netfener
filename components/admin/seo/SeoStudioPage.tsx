import Link from "next/link";
import { getSeoStudio } from "@/server/services/seo/studio.service";
import { SeoBrandForm } from "./SeoStudioForms";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export async function SeoStudioPage({
  actorId,
  page,
}: {
  actorId: string;
  page?: string;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const result = await getSeoStudio(actorId, page);
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">{L("Makale stüdyosu", "Article studio")}</h2>
      <p>
        {L("Anahtar kelime → brief → yazı → kontrol. Yazıyı dış bir araçta hazırlayıp buraya yapıştırabilir ya da Otomasyon sayfasından Claude ile ürettirebilirsiniz. Yayın kapısındaki tüm kontroller her iki durumda da uygulanır.", "Keyword → brief → writing → checks. Write the post in another tool and paste it here, or have Claude generate it from the Automation page. Every publishing-gate check applies either way.")}
      </p>
      <Link className="primary-button" href="/admin/seo/keywords">
        {L("Anahtar kelimeden brief başlat", "Start a brief from a keyword")}
      </Link>
      <details className="dashboard-panel p-5">
        <summary className="cursor-pointer font-bold">
          {L("Marka profili ve hedef kitle", "Brand profile and audience")}
        </summary>
        <div className="mt-4">
          <SeoBrandForm initial={result.brand} />
        </div>
      </details>
      <ul className="space-y-3">
        {result.items.map((item) => (
          <li key={item.id} className="dashboard-panel space-y-2 p-5">
            <h3 className="font-bold">{item.post.title}</h3>
            <p>
              {item.keyword.keyword} ·{" "}
              {item.post.status === "PUBLISHED"
                ? L("Yayında", "Published")
                : item.briefReady
                  ? L("Taslak çalışma alanı", "Draft workspace")
                  : L("Brief hazırlanıyor", "Writing the brief")}
            </p>
            <Link
              className="ghost-button"
              href={`/admin/seo/studio/${item.id}`}
            >
              {L("Briefi ve yazıyı aç", "Open the brief and the post")}
            </Link>
          </li>
        ))}
      </ul>
      {!result.items.length ? (
        <p className="dashboard-panel p-5">
          {L("Henüz makale çalışma alanı yok. Anahtar kelimelerden “Brief oluştur / aç” seçin.", "No article workspaces yet. Choose “Create / open brief” on a keyword.")}
        </p>
      ) : null}
      <nav aria-label={L("Stüdyo sayfaları", "Studio pages")} className="flex gap-4">
        <span>
          {L(`${result.count} taslak · Sayfa ${result.page}`, `${result.count} drafts · Page ${result.page}`)}
        </span>
        {result.page > 1 ? (
          <Link href={`/admin/seo/studio?page=${result.page - 1}`}>{L("Önceki", "Previous")}</Link>
        ) : null}
        {result.page * 20 < result.count ? (
          <Link href={`/admin/seo/studio?page=${result.page + 1}`}>
            {L("Sonraki", "Next")}
          </Link>
        ) : null}
      </nav>
    </section>
  );
}
