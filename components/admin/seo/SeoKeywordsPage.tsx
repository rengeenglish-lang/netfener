import { CreateSeoDraftButton } from "./SeoStudioForms";
import Link from "next/link";
import { listSeoKeywords } from "@/server/services/seo/keywords.service";
import { SeoKeywordForm } from "./SeoKeywordForm";
import { SeoKeywordImport } from "./SeoKeywordImport";
import { QueueGenerationButton } from "./SeoAutomationControls";
import { INTENT_LABELS, INTENT_LABELS_EN, SIGNAL_LABELS_EN, type KeywordInput } from "@/lib/seo/keywords";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export async function SeoKeywordsPage({
  actorId,
  opportunities,
  query,
}: {
  actorId: string;
  opportunities: boolean;
  query: { q?: string; page?: string; archived?: string };
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const result = await listSeoKeywords(actorId, query);
  const section = opportunities ? "opportunities" : "keywords";
  const url = (page: number) =>
    `/admin/seo/${section}?page=${page}&q=${encodeURIComponent(result.q)}&archived=${query.archived === "true"}`;
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">
        {opportunities ? L("İçerik fırsatları", "Content opportunities") : L("Anahtar kelimeler", "Keywords")}
      </h2>
      <p>
        {L("Öncelik değerlendirmesi mevcut envantere ve editörün seçtiği arama\n        amacına dayanır. Arama hacmi ve sıralama olasılığı henüz bağlı değildir.", "Priority is assessed from the current inventory and the search intent the editor picked. Search volume and ranking likelihood aren’t connected yet.")}
      </p>
      {result.truncated ? (
        <p role="status">
          {L("Değerlendirme ilk 2.000 envanter kaydıyla sınırlıdır.", "The assessment is limited to the first 2,000 inventory records.")}
        </p>
      ) : null}
      {!opportunities ? (
        <details className="dashboard-panel p-5">
          <summary className="cursor-pointer font-bold">
            {L("Anahtar kelime ekle", "Add a keyword")}
          </summary>
          <div className="mt-4">
            <SeoKeywordForm exams={result.exams} />
          </div>
        </details>
      ) : null}
      {!opportunities ? (
        <details className="dashboard-panel p-5">
          <summary className="cursor-pointer font-bold">{L("Toplu içe aktar (liste yapıştır)", "Bulk import (paste a list)")}</summary>
          <div className="mt-4">
            <SeoKeywordImport />
          </div>
        </details>
      ) : (
        <Link className="ghost-button" href="/admin/seo/keywords">
          {L("Anahtar kelimeleri yönet", "Manage keywords")}
        </Link>
      )}
      <form className="flex flex-wrap items-end gap-3">
        <label>
          {L("Kelime ara", "Search keywords")}
          <input
            name="q"
            defaultValue={result.q}
            maxLength={100}
            className="block rounded-lg border p-3 focus-ring"
          />
        </label>
        <label className="flex items-center gap-2">
          <input
            name="archived"
            type="checkbox"
            value="true"
            defaultChecked={query.archived === "true"}
          />
          {L("Arşivlenenler", "Archived")}
        </label>
        <button className="ghost-button">{L("Filtrele", "Filter")}</button>
      </form>
      <p>
        {L(`${result.count} kayıt · Sayfa ${result.page}`, `${result.count} records · Page ${result.page}`)}
      </p>
      <ul className="space-y-4">
        {result.items.map((item) => (
          <li key={item.id} className="dashboard-panel space-y-3 p-5">
            <h3 className="text-lg font-bold">{item.keyword}</h3>
            {!item.archived ? (
              <div className="flex flex-wrap items-start gap-3">
                <CreateSeoDraftButton keywordId={item.id} />
                <QueueGenerationButton keywordId={item.id} />
              </div>
            ) : null}
            <p>
              {item.languageCode} · {item.market} ·{" "}
              {(locale === "en" ? INTENT_LABELS_EN : INTENT_LABELS)[item.intent] ?? item.intent}
            </p>
            <p className="whitespace-pre-wrap break-words">{item.sourceNote}</p>
            <p>
              <strong>{L("İçerik uygunluğu", "Content fit")}: {item.assessment.relevance}/100</strong>{" "}
              · {L("Arama hacmi: veri bağlı değil", "Search volume: no data connected")}
            </p>
            <ul>
              {item.assessment.signals.map((s) => (
                <li key={s.label}>
                  {locale === "en" ? SIGNAL_LABELS_EN[s.label] ?? s.label : s.label}: {s.points}
                </li>
              ))}
            </ul>
            {item.assessment.duplicate ? (
              <p role="status" className="font-semibold">
                {L("Benzer başlık bulundu. Yeni içerik yazmadan önce mevcut sayfayı\n                güncelleme seçeneğini değerlendirin.", "A similar title was found. Consider updating the existing page before writing new content.")}
              </p>
            ) : null}
            <details>
              <summary className="cursor-pointer">
                {L("İlgili envanter sayfaları", "Related inventory pages")} ({item.assessment.related.length})
              </summary>
              <ul className="mt-2 space-y-2">
                {item.assessment.related.map((r) => (
                  <li key={r.id}>
                    <Link className="underline break-words" href={r.url}>
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {!item.assessment.related.length ? (
                <p>
                  {L("İlgili kayıt yok. Envanter taramasını ve sınav seçimini\n                  kontrol edin.", "No related records. Check the inventory scan and the exam choice.")}
                </p>
              ) : null}
            </details>
            {!opportunities ? (
              <details>
                <summary className="cursor-pointer font-semibold">
                  {L("Düzenle / arşivle", "Edit / archive")}
                </summary>
                <div className="mt-4">
                  <SeoKeywordForm
                    key={`${item.id}:${item.revision}`}
                    exams={result.exams}
                    initial={{
                      id: item.id,
                      keyword: item.keyword,
                      languageCode: item.languageCode,
                      market: item.market,
                      intent: item.intent as KeywordInput["intent"],
                      examId: item.examId,
                      sourceNote: item.sourceNote,
                      revision: item.revision,
                      archived: item.archived,
                    }}
                  />
                </div>
              </details>
            ) : null}
          </li>
        ))}
      </ul>
      {!result.items.length ? (
        <p className="dashboard-panel p-5">
          {L("Henüz kayıt yok. Araştırdığınız bir anahtar kelimeyi ve öğrenci\n          ihtiyacını ekleyerek başlayın.", "No records yet. Start by adding a keyword you researched and the student need behind it.")}
        </p>
      ) : null}
      <nav aria-label={L("Anahtar kelime sayfaları", "Keyword pages")} className="flex gap-4">
        {result.page > 1 ? (
          <Link className="ghost-button" href={url(result.page - 1)}>
            {L("Önceki", "Previous")}
          </Link>
        ) : null}
        {result.page * 30 < result.count ? (
          <Link className="ghost-button" href={url(result.page + 1)}>
            {L("Sonraki", "Next")}
          </Link>
        ) : null}
      </nav>
    </section>
  );
}
