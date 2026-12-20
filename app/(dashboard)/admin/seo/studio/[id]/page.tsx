import { isOwner } from "@/lib/roles";
import { LinkPlanForm } from "@/components/admin/seo/SeoPlanningForms";
import { getPlanningChoices } from "@/server/services/seo/planning.service";
import { SeoIntelligence } from "@/components/admin/seo/SeoIntelligence";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getSeoDraft } from "@/server/services/seo/studio.service";
import {
  SeoBriefForm,
  SeoManualPrompt,
  SeoArticleForm,
  SeoReviewForm,
} from "@/components/admin/seo/SeoStudioForms";
import { STAGE_LABELS, STAGE_LABELS_EN } from "@/lib/seo/studio";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getPublishingState } from "@/server/services/seo/publishing.service";
import {
  PublishingStepForm,
  ScheduleForm,
  RestoreVersionForm,
} from "@/components/admin/seo/SeoPublishingForms";
import { VERSION_REASONS, VERSION_REASONS_EN } from "@/lib/seo/publishing";
const whenIn = (locale: Locale) => (v: string | Date) =>
  new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(new Date(v));
export default async function SeoArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const when = whenIn(locale);
  const actor = await getAuthContext();
  if (!isOwner(actor?.role)) forbidden();
  const { id } = await params;
  const item = await getSeoDraft(actor.id, id);
  if (!item) notFound();
  const publishing = await getPublishingState(actor.id, id);
  const choices = await getPlanningChoices(actor.id, item.approvedLinks.map(l => l.itemId));
  return (
    <section className="max-w-4xl space-y-6">
      <Link className="ghost-button" href="/admin/seo/studio">
        ← {L("Makale stüdyosu", "Article studio")}
      </Link>
      <h2 className="text-2xl font-bold">{item.post.title}</h2>
      <p role="status">{(locale === "en" ? STAGE_LABELS_EN : STAGE_LABELS)[item.stage]}</p>
      {item.published ? (
        <p className="dashboard-panel p-5">
          {L("Bu yazı yayında; stüdyo salt okunur. Düzenlemek için aşağıdaki “Yayın” bölümünden yayından kaldırın; her sürüm geçmişte saklanır.", "This post is published; the studio is read-only. To edit it, unpublish it under “Publishing” below; every version is kept in the history.")}
        </p>
      ) : null}
      <details open={!item.briefReady} className="dashboard-panel p-5">
        <summary className="cursor-pointer text-lg font-bold">
          {L("1. Brief ve kaynaklar", "1. Brief and sources")}
        </summary>
        <div className="mt-4">
          {!item.published ? (
            <SeoBriefForm
              id={id}
              revision={item.revision}
              brief={item.brief}
              ready={item.briefReady}
              catalogue={item.catalogue}
            />
          ) : (
            <p className="whitespace-pre-wrap">{item.brief.outline}</p>
          )}
        </div>
      </details>
      <SeoIntelligence actorId={actor.id} id={id} />
      <section className="dashboard-panel space-y-4 p-5">
        <h3 className="text-lg font-bold">{L("Onaylı iç bağlantılar", "Approved internal links")}</h3>
        <p>{L("En fazla 12 bağlantı. Kaydetme hedefleri yeniden doğrular ve önceki editör incelemesini kaldırır. Metne otomatik eklenmez; yayın aşamasında kullanılacak bağlantı planıdır.", "Up to 12 links. Saving checks the targets again and clears the previous editor review. Links are not added to the text automatically; this is the link plan for publishing.")}</p>
        {!item.published ? <LinkPlanForm key={item.revision} id={id} revision={item.revision} links={item.approvedLinks.map(({itemId,label})=>({itemId,label}))} choices={choices}/> : null}
        <ul>{item.approvedLinks.map(l=><li key={l.itemId}>{l.destination ? <Link className="underline" href={l.destination.url}>{l.label}</Link> : <span role="alert">{l.label} {L("— hedef artık kullanılamıyor; kaldırın veya yeniden seçin.", "— this target is no longer available; remove it or choose again.")}</span>}</li>)}</ul>
      </section>
      {item.missingCta ? (
        <p role="alert">
          {L("Seçilen bağlantı artık envanterde bulunmuyor. Briefteki bağlantıyı güncelleyin.", "The chosen link is no longer in the inventory. Update the link in the brief.")}
        </p>
      ) : null}
      {item.prompt ? (
        <details className="dashboard-panel p-5">
          <summary className="cursor-pointer text-lg font-bold">
            {L("2. ChatGPT ile taslak hazırla", "2. Draft it with ChatGPT")}
          </summary>
          <div className="mt-4">
            <SeoManualPrompt text={item.prompt} />
          </div>
        </details>
      ) : (
        <p>{L("İstemi açmak için briefi tamamlayıp hazır olarak kaydedin.", "Finish the brief and save it as ready to open the prompt.")}</p>
      )}
      {item.briefReady && !item.published ? (
        <details open className="dashboard-panel p-5">
          <summary className="cursor-pointer text-lg font-bold">
            {L("3. Makale ve metaveriler", "3. Article and metadata")}
          </summary>
          <div className="mt-4">
            <SeoArticleForm
              id={id}
              revision={item.revision}
              postUpdatedAt={item.postUpdatedAt}
              post={item.post}
            />
          </div>
        </details>
      ) : null}
      <section
        className="dashboard-panel space-y-4 p-5"
        aria-label={L("Kaydedilmiş taslak kontrolleri", "Saved draft checks")}
      >
        <h3 className="text-lg font-bold">{L("4. Kaydedilmiş taslağın kontrolü", "4. Check the saved draft")}</h3>
        <p>
          <strong>{L("Kontrol listesi", "Checklist")}: {item.report.score}/100</strong> ·{" "}
          {L(`${item.report.wordCount} kelime`, `${item.report.wordCount} words`)}
        </p>
        <ul className="space-y-2">
          {item.report.checks.map((c) => (
            <li key={c.id}>
              {c.passed ? L("✓ Tamam", "✓ Done") : L("Eksik", "Missing")} — {c.label}
              {c.critical ? L(" (zorunlu)", " (required)") : ""}
            </li>
          ))}
        </ul>
        {item.report.warnings.map((w) => (
          <p key={w} className="text-sm">
            {w}
          </p>
        ))}
        {item.briefReady && !item.published ? (
          <SeoReviewForm
            id={id}
            revision={item.revision}
            postUpdatedAt={item.postUpdatedAt}
            eligible={item.report.checks.every((c) => !c.critical || c.passed)}
          />
        ) : null}
        <p className="text-sm">
          {L("İnceleme yayın izni değildir; yayın için aşağıdaki ayrı onay adımı gerekir.", "A review is not permission to publish; publishing needs the separate approval step below.")}
        </p>
      </section>
      {publishing ? (
        <section className="dashboard-panel space-y-4 p-5" aria-label={L("Yayın", "Publishing")}>
          <h3 className="text-lg font-bold">{L("5. Yayın", "5. Publishing")}</h3>
          <p>
            {L("Yayın kapısı her işlemde güncel veriyle yeniden denetlenir; geçilemezse yazı yayınlanmaz ve düzeltme beklenir. Zorlama seçeneği yoktur.", "The publishing gate is checked again with fresh data at every step; if it fails, the post isn’t published until it’s fixed. There is no override.")}
          </p>
          <ul className="space-y-1">
            {publishing.gate.checks.map((c) => (
              <li key={c.id}>
                {c.passed ? L("✓ Tamam", "✓ Done") : L("Eksik", "Missing")} — {c.label}
              </li>
            ))}
          </ul>
          {item.scheduleError ? (
            <p role="alert">{L("Zamanlanmış yayın durduruldu", "Scheduled publishing stopped")}: {item.scheduleError}</p>
          ) : null}
          {item.published ? (
            <div className="space-y-2">
              <p>
                {L("Yayında", "Published")}{publishing.publishedAt ? ` · ${when(publishing.publishedAt)}` : ""}.{" "}
                <Link className="underline" href={`/blog/${item.post.slug}`}>{L("Yazıyı aç", "Open the post")}</Link>
              </p>
              <PublishingStepForm
                id={id}
                revision={item.revision}
                mode="unpublish"
                label={L("Yayından kaldır ve düzenle", "Unpublish and edit")}
                confirmLabel={L("Yazının yayından kalkacağını ve bu adreste 404 döneceğini anlıyorum.", "I understand the post will be taken down and this address will return 404.")}
                tone="ghost-button"
              />
            </div>
          ) : item.stage === "SCHEDULED" ? (
            <div className="space-y-3">
              <p>
                {L("Zamanlandı", "Scheduled")}: <strong>{item.scheduledFor ? when(item.scheduledFor) : ""}</strong>.{" "}
                {L("Vercel Cron 3 saatte bir çalışır; yazı zamanı geçtikten sonraki ilk çalışmada yayınlanır.", "Vercel Cron runs every 3 hours; the post is published on the first run after its time.")}
              </p>
              <PublishingStepForm id={id} revision={item.revision} mode="cancel" label={L("Zamanlamayı iptal et", "Cancel the schedule")} tone="ghost-button" />
            </div>
          ) : item.stage === "APPROVED" ? (
            <div className="space-y-5">
              <p>{L("Onaylandı", "Approved")}{publishing.approvedAt ? ` · ${when(publishing.approvedAt)}` : ""}. {L("Yazı henüz yayınlanmadı.", "The post isn’t published yet.")}</p>
              <div>
                <h4 className="font-bold">{L("Zamanla", "Schedule")}</h4>
                <ScheduleForm id={id} revision={item.revision} current={null} />
              </div>
              <div>
                <h4 className="font-bold">{L("Şimdi yayınla", "Publish now")}</h4>
                <PublishingStepForm
                  id={id}
                  revision={item.revision}
                  mode="publish"
                  label={L("Şimdi yayınla", "Publish now")}
                  confirmLabel={L("Yazı herkese açık olacak ve site haritasına girecek; bunu onaylıyorum.", "The post will be public and added to the sitemap; I confirm this.")}
                />
              </div>
              <PublishingStepForm id={id} revision={item.revision} mode="revoke" label={L("Onayı geri al", "Withdraw approval")} tone="ghost-button" />
            </div>
          ) : item.stage === "REVIEWED" ? (
            <PublishingStepForm
              id={id}
              revision={item.revision}
              mode="approve"
              label={L("Yayın için onayla", "Approve for publishing")}
              confirmLabel={L("Metni, bağlantıları ve metaverileri yayınlanmaya hazır olarak onaylıyorum. Onay yazıyı yayınlamaz.", "I approve the text, links and metadata as ready to publish. Approval does not publish the post.")}
              extra={{ postUpdatedAt: item.postUpdatedAt }}
              disabled={!publishing.gate.checks.filter((c) => c.id !== "approved").every((c) => c.passed)}
            />
          ) : (
            <p>{L("Onay için önce brief, makale ve editör incelemesi tamamlanmalı.", "Approval needs the brief, the article and the editor review to be finished first.")}</p>
          )}
        </section>
      ) : null}
      {publishing ? (
        <section className="dashboard-panel space-y-3 p-5" aria-label={L("Sürüm geçmişi", "Version history")}>
          <h3 className="text-lg font-bold">{L("Sürüm geçmişi", "Version history")}</h3>
          {publishing.versions.length ? (
            <ol className="space-y-2">
              {publishing.versions.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center gap-3">
                  <span>
                    {L("Sürüm", "Version")} {v.version} · {(locale === "en" ? VERSION_REASONS_EN : VERSION_REASONS)[v.reason] ?? v.reason} · {when(v.createdAt)} · {v.editor}
                    {v.score !== null ? L(` · kontrol listesi ${v.score}/100`, ` · checklist ${v.score}/100`) : ""}
                  </span>
                  {!item.published ? (
                    <RestoreVersionForm
                      id={id}
                      revision={item.revision}
                      postUpdatedAt={item.postUpdatedAt}
                      versionId={v.id}
                      version={v.version}
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <p>{L("Henüz sürüm yok; ilk kayıttan sonra oluşur.", "No versions yet; one is made after the first save.")}</p>
          )}
          <p className="text-sm">{L("Geri yükleme yalnızca taslak metni değiştirir ve yeniden inceleme/onay gerektirir. Performans bağlamı Faz 5’te (Search Console) eklenecek.", "Restoring only changes the draft text and needs a new review and approval. Performance context will come with Search Console.")}</p>
        </section>
      ) : null}
      <details className="dashboard-panel p-5">
        <summary className="cursor-pointer font-bold">
          {L("Kaydedilmiş metnin önizlemesi", "Preview of the saved text")}
        </summary>
        <article className="mt-4 space-y-4 break-words">
          <h3 className="text-xl font-bold">{item.post.title}</h3>
          {item.post.content.split(/\n\s*\n/).map((p, i) => (
            <p key={i} className="whitespace-pre-wrap">
              {p}
            </p>
          ))}
        </article>
      </details>
      <section className="dashboard-panel space-y-4 p-5" aria-label={L("Önizlemeler", "Previews")}>
        <h3 className="font-bold">{L("Arama sonucu ve paylaşım önizlemesi", "Search result and share preview")}</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold">{L("Arama sonucu (masaüstü)", "Search result (desktop)")}</p>
            <p className="break-all text-sm">netfener.com › blog › {item.post.slug}</p>
            <p className="font-bold">{item.post.seoTitle || item.post.title}</p>
            <p>{item.post.seoDescription || L("SEO açıklaması henüz yok.", "No SEO description yet.")}</p>
          </div>
          <div className="max-w-[320px]">
            <p className="text-sm font-semibold">{L("Arama sonucu (mobil, dar)", "Search result (mobile, narrow)")}</p>
            <p className="break-all text-xs">netfener.com › blog › {item.post.slug}</p>
            <p className="font-bold leading-snug">{item.post.seoTitle || item.post.title}</p>
            <p className="text-sm">{(item.post.seoDescription || L("SEO açıklaması henüz yok.", "No SEO description yet.")).slice(0, 120)}</p>
          </div>
        </div>
        <div className="max-w-md rounded-lg border border-[color:var(--border)] p-4">
          <p className="text-sm font-semibold">{L("Sosyal paylaşım kartı", "Social share card")}</p>
          <p className="text-xs uppercase">netfener.com</p>
          <p className="font-bold">{item.post.seoTitle || item.post.title}</p>
          <p className="text-sm">{item.post.seoDescription || item.post.excerpt || L("Açıklama yok.", "No description.")}</p>
        </div>
        <p className="text-sm">
          {L("Bunlar önizlemedir; Google görünümü, sıralama veya dizine eklenme garantisi değildir.", "These are previews; they don’t guarantee how Google shows, ranks or indexes the page.")}
        </p>
      </section>
    </section>
  );
}
