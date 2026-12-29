"use client";
import { useActionState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { type AutomationActionState, automationAction } from "@/app/actions/admin-seo-automation";
const initial: AutomationActionState = { ok: false, message: "" };

function Msg({ s }: { s: AutomationActionState }) {
  return s.message ? <p role={s.ok ? "status" : "alert"} className="max-w-lg text-sm">{s.message}</p> : null;
}
/** Header control. Always visible so an emergency stop is one click from any SEO page. */
export function EmergencyStopButton({ stopped, revision }: { stopped: boolean; revision: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(automationAction, initial);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="mode" value={stopped ? "resume" : "stop"} />
      <input type="hidden" name="revision" value={revision} />
      <button disabled={pending} className={stopped ? "primary-button" : "ghost-button border border-[color:var(--danger)] text-[color:var(--danger)]"}>
        {pending ? L("İşleniyor…", "Working…") : stopped ? L("Otomasyonu devam ettir", "Resume automation") : L("Acil durdur", "Emergency stop")}
      </button>
      <Msg s={state} />
    </form>
  );
}
export function AutoSyncToggle({ enabled, revision, disabled }: { enabled: boolean; revision: number; disabled: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(automationAction, initial);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="mode" value="autosync" />
      <input type="hidden" name="revision" value={revision} />
      <input type="hidden" name="enabled" value={String(!enabled)} />
      <button disabled={pending || disabled} className="ghost-button border border-[color:var(--border)]">
        {pending ? L("İşleniyor…", "Working…") : enabled ? L("Otomatik veri eşitlemeyi kapat", "Turn off automatic data sync") : L("Otomatik veri eşitlemeyi aç", "Turn on automatic data sync")}
      </button>
      <Msg s={state} />
    </form>
  );
}
export function JobButton({ jobId, mode, label }: { jobId: string; mode: "retry" | "cancel"; label: string }) {
  const [state, action, pending] = useActionState(automationAction, initial);
  return (
    <form action={action} className="inline-flex items-center gap-2">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="jobId" value={jobId} />
      <input type="hidden" name="revision" value="0" />
      <button disabled={pending} className="ghost-button text-sm">{pending ? "…" : label}</button>
      <Msg s={state} />
    </form>
  );
}

function Toggle({ mode, enabled, revision, disabled, on, off }: { mode: string; enabled: boolean; revision: number; disabled: boolean; on: string; off: string }) {
  const locale = useLocale();
  const [state, action, pending] = useActionState(automationAction, initial);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="revision" value={revision} />
      <input type="hidden" name="enabled" value={String(!enabled)} />
      <button disabled={pending || disabled} className="ghost-button border border-[color:var(--border)]">
        {pending ? t(locale, "İşleniyor…", "Working…") : enabled ? off : on}
      </button>
      <Msg s={state} />
    </form>
  );
}
export function AutoGenerateToggle(p: { enabled: boolean; revision: number; disabled: boolean }) {
  const locale = useLocale();
  return <Toggle {...p} mode="autogenerate" on={t(locale, "Otomatik makale üretimini aç", "Turn on automatic article writing")} off={t(locale, "Otomatik makale üretimini kapat", "Turn off automatic article writing")} />;
}
export function AutoPublishToggle(p: { enabled: boolean; revision: number; disabled: boolean }) {
  const locale = useLocale();
  return <Toggle {...p} mode="autopublish" on={t(locale, "Puanı geçen yazıları otomatik yayınla", "Auto-publish posts that pass the score")} off={t(locale, "Otomatik yayını kapat", "Turn off auto-publishing")} />;
}
export function RunNowButton({ disabled }: { disabled: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(automationAction, initial);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="mode" value="runnow" />
      <input type="hidden" name="revision" value="0" />
      <button disabled={pending || disabled} className="primary-button">
        {pending ? L("Çalışıyor… (yaklaşık 1 dakika sürebilir)", "Running… (may take about a minute)") : L("Şimdi bir iş çalıştır", "Run a job now")}
      </button>
      <Msg s={state} />
    </form>
  );
}
export function QueueGenerationButton({ keywordId }: { keywordId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(automationAction, initial);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="mode" value="generate" />
      <input type="hidden" name="keywordId" value={keywordId} />
      <input type="hidden" name="revision" value="0" />
      <button disabled={pending} className="ghost-button border border-[color:var(--border)]">
        {pending ? L("Sıraya alınıyor…", "Queuing…") : L("Claude ile yazdır (sıraya al)", "Write with Claude (queue)")}
      </button>
      <Msg s={state} />
    </form>
  );
}
