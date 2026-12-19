import { readAutomation } from "@/server/services/seo/automation.service";
import { listJobs } from "@/server/services/seo/jobs.service";
import { getBudgetReport } from "@/server/services/seo/budget.service";
import { gscStatus } from "@/server/services/seo/performance.service";
import { readSeoSettings } from "@/server/services/seo/settings.service";
import { claudeConfig } from "@/server/seo/claude";
import { JOB_LABELS, JOB_LABELS_EN, STATUS_LABELS, STATUS_LABELS_EN } from "@/lib/seo/automation";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { AutoGenerateToggle, AutoPublishToggle, AutoSyncToggle, EmergencyStopButton, JobButton, RunNowButton } from "./SeoAutomationControls";
const whenIn = (locale: Locale) => (d: Date | null) => (d ? new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(d) : "—");
const usd = (n: number) => `$${n.toFixed(2)}`;

export async function SeoAutomationPage({ actorId }: { actorId: string }) {
  const [auto, jobs, budget, seo] = await Promise.all([readAutomation(), listJobs(actorId), getBudgetReport(actorId), readSeoSettings()]);
  const cfg = seo.settings;
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const when = whenIn(locale);
  const jobLabels = locale === "en" ? JOB_LABELS_EN : JOB_LABELS;
  const statusLabels = locale === "en" ? STATUS_LABELS_EN : STATUS_LABELS;
  const ready = [
    { ok: cfg.provider === "ANTHROPIC" && cfg.model.length > 0, label: L("Ayarlar’da sağlayıcı ANTHROPIC ve model adı (örn. claude-sonnet-5-5)", "Provider ANTHROPIC and a model name in Settings (e.g. claude-sonnet-5-5)") },
    { ok: Boolean(claudeConfig()), label: L("Sunucuda ANTHROPIC_API_KEY ile SEO_AI_INPUT_USD_PER_MTOK / SEO_AI_OUTPUT_USD_PER_MTOK tanımlı", "ANTHROPIC_API_KEY plus SEO_AI_INPUT_USD_PER_MTOK / SEO_AI_OUTPUT_USD_PER_MTOK set on the server") },
    { ok: cfg.monthlyBudgetUsd > 0, label: L("Ayarlar’da aylık AI bütçesi 0’dan büyük", "Monthly AI budget above 0 in Settings") },
  ];
  const canGenerate = ready.every((r) => r.ok) && !auto.state.emergencyStop;
  const { state, revision } = auto;
  const b = budget.state;
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">{L("Otomasyon", "Automation")}</h2>
      {locale === "en" ? (
        <p>
          This page runs the automatic jobs. <strong>Data jobs</strong> (Search Console sync, inventory scan) only read. <strong>Article writing</strong> uses Claude, and every
          call first reserves from the AI budget, so the budget is never exceeded. A written post publishes itself only if it passes <strong>every publishing-gate check</strong> and
          the minimum checklist score ({cfg.minimumQualityScore}), and only when auto-publishing is on. Posts that don’t pass are left for review. The emergency stop halts everything at once.
        </p>
      ) : (
        <p>
          Bu sayfa otomatik işleri yönetir. <strong>Veri işleri</strong> (Search Console eşitleme, envanter taraması) yalnızca okur. <strong>Makale üretimi</strong> Claude ile
          yapılır ve her çağrı önce AI bütçesinden rezervasyon yapar; bütçe asla aşılmaz. Üretilen yazı, ancak <strong>yayın kapısındaki tüm kontroller</strong> ve en düşük kontrol
          listesi puanı ({cfg.minimumQualityScore}) geçilirse — ve yalnızca otomatik yayın açıksa — kendiliğinden yayınlanır. Geçmeyen yazı incelemeye bırakılır.
          Acil durdurma her şeyi anında durdurur.
        </p>
      )}
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("Durum", "Status")}>
        <h3 className="text-lg font-bold">{L("Durum", "Status")}: {state.emergencyStop ? L("ACİL DURDURULDU", "EMERGENCY STOPPED") : L("Normal", "Normal")}</h3>
        <p className="text-sm">
          {state.emergencyStop
            ? L("İş çalıştırma ve zamanlanmış otomatik yayın durduruldu. Taslaklar, zamanlamalar ve ölçümler korunur; elle yayın hâlâ mümkündür.", "Job runs and scheduled auto-publishing are stopped. Drafts, schedules and measurements are kept; manual publishing still works.")
            : L("Acil durdurma tüm bekleyen işleri iptal eder ve zamanlanmış otomatik yayını durdurur; hiçbir şey silinmez.", "The emergency stop cancels all pending jobs and stops scheduled auto-publishing; nothing is deleted.")}
        </p>
        <EmergencyStopButton stopped={state.emergencyStop} revision={revision} />
        <div className="border-t border-[color:var(--border)] pt-3">
          <p className="mb-2 text-sm">
            {L("Otomatik veri eşitleme", "Automatic data sync")}: <strong>{state.autoSync ? L("açık", "on") : L("kapalı", "off")}</strong>.{" "}
            {L("Açıkken 3 saatte bir çalışma son 28 günü ve öncesindeki 28 günü Search Console’dan çeker", "When on, a run every 3 hours pulls the last 28 days and the 28 days before from Search Console")}
            {" "}({gscStatus().configured ? L("API bağlı", "API connected") : L("API bağlı değil — yalnızca envanter taraması çalışır", "API not connected — only the inventory scan runs")}){" "}
            {L("ve içerik envanterini haftada bir tarar.", "and scans the content inventory once a week.")}
          </p>
          <AutoSyncToggle enabled={state.autoSync} revision={revision} disabled={state.emergencyStop} />
        </div>
      </section>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("Makale üretimi", "Article writing")}>
        <h3 className="text-lg font-bold">{L("Claude ile makale üretimi", "Article writing with Claude")}</h3>
        <ul className="space-y-1 text-sm">
          {ready.map((r) => (
            <li key={r.label}>{r.ok ? "✓" : "✗"} {r.label}</li>
          ))}
        </ul>
        <p className="text-sm">
          {L(`Günlük sınır ${cfg.dailyArticleLimit}, haftalık sınır ${cfg.weeklyArticleLimit} makale (Ayarlar).`, `Daily limit ${cfg.dailyArticleLimit}, weekly limit ${cfg.weeklyArticleLimit} articles (Settings).`)}{" "}
          {L("Otomatik üretim", "Auto-writing")}: <strong>{state.autoGenerate ? L("açık", "on") : L("kapalı", "off")}</strong>
          {" "}· {L("Otomatik yayın", "Auto-publishing")}: <strong>{state.autoPublish ? L("açık", "on") : L("kapalı", "off")}</strong>.{" "}
          {L("Üretim, anahtar kelime listesinin başından başlar; her kelime için bir kez yazılır ve mevcut taslakların üzerine asla yazılmaz.", "Writing starts from the top of the keyword list; each keyword is written once and existing drafts are never overwritten.")}
        </p>
        <div className="flex flex-wrap items-start gap-3">
          <AutoGenerateToggle enabled={state.autoGenerate} revision={revision} disabled={state.emergencyStop || !canGenerate} />
          <AutoPublishToggle enabled={state.autoPublish} revision={revision} disabled={state.emergencyStop || !state.autoGenerate} />
          <RunNowButton disabled={!canGenerate} />
        </div>
        <p className="text-sm">
          {L("Bir kelimeyi hemen yazdırmak için “Anahtar kelimeler” sayfasında “Claude ile yazdır” düğmesini kullanın, ardından burada “Şimdi bir iş çalıştır”a basın.", "To write a keyword right away, use “Write with Claude” on the Keywords page, then press “Run a job now” here.")}
        </p>
      </section>
      <section className="dashboard-panel space-y-3 p-5" aria-label={L("İşler", "Jobs")}>
        <h3 className="text-lg font-bold">{L("Son işler", "Recent jobs")}</h3>
        {jobs.length ? (
          <ul className="space-y-3">
            {jobs.map((j) => (
              <li key={j.id} className="space-y-1">
                <p>
                  <strong>{jobLabels[j.type] ?? j.type}</strong> · {statusLabels[j.status] ?? j.status} · {L("deneme", "attempt")} {j.attempts}/{j.maxAttempts} · {j.status === "QUEUED" ? L(`planlanan ${when(j.runAt)}`, `scheduled ${when(j.runAt)}`) : L(`bitiş ${when(j.finishedAt)}`, `finished ${when(j.finishedAt)}`)}
                </p>
                {j.lastError ? <p className="text-sm text-[color:var(--danger)]">{L("Hata", "Error")}: {j.lastError}</p> : null}
                {j.status === "FAILED" || j.status === "CANCELLED" ? <JobButton jobId={j.id} mode="retry" label={L("Yeniden dene", "Retry")} /> : null}
                {j.status === "QUEUED" ? <JobButton jobId={j.id} mode="cancel" label={L("İptal et", "Cancel")} /> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p>{L("Henüz iş yok.", "No jobs yet.")}</p>
        )}
      </section>
      <section className="dashboard-panel space-y-2 p-5" aria-label={L("AI maliyeti", "AI cost")}>
        <h3 className="text-lg font-bold">{L("AI maliyeti ve bütçe", "AI cost and budget")}</h3>
        <p className="text-sm">
          {L("Sağlayıcı", "Provider")}: {budget.provider === "NONE" ? L("yapılandırılmadı", "not set up") : budget.provider}.{" "}
          {L("Her Claude çağrısı önce buradaki bütçeden rezervasyon yapar, bittiğinde gerçek maliyet yazılır; bütçe asla sessizce aşılmaz. Bütçe 0 = AI harcaması yok.", "Every Claude call first reserves from this budget and records the real cost when it finishes; the budget is never silently exceeded. Budget 0 = no AI spending.")}
        </p>
        <p>
          {budget.month}: {L("harcanan", "spent")} {usd(b.spent)} · {L("rezerve", "reserved")} {usd(b.reserved)} · {L("aylık bütçe", "monthly budget")} {b.cap > 0 ? usd(b.cap) : L("tanımsız", "not set")}
          {b.ratio !== null ? L(` · %${Math.round(b.ratio * 100)} kullanıldı`, ` · ${Math.round(b.ratio * 100)}% used`) : ""}
          {b.warning >= 0.5 ? L(` · uyarı eşiği: %${b.warning * 100}`, ` · warning threshold: ${b.warning * 100}%`) : ""}
        </p>
        <p className="text-sm">{L("Bugün", "Today")} {usd(budget.today)} · {L("7 gün", "7 days")} {usd(budget.days7)} · {L("30 gün", "30 days")} {usd(budget.days30)} · {L(`bu ay ${budget.operations} işlem`, `${budget.operations} operations this month`)}</p>
      </section>
    </section>
  );
}
