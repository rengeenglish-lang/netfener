"use client";
import { useActionState, useState } from "react";
import {
  saveSeoSettingsAction,
  type SeoActionState,
} from "@/app/actions/admin-seo";
import {
  seoSettingsSchema,
  type SeoSettingsEnvelope,
} from "@/lib/seo/settings";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
export function SeoSettingsForm({
  initial,
  exams,
}: {
  initial: SeoSettingsEnvelope;
  exams: { id: string; name: string }[];
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [settings, setSettings] = useState(initial.settings);
  const [state, action, pending] = useActionState(saveSeoSettingsAction, {
    status: "idle",
    revision: initial.revision,
  } as SeoActionState);
  const validation = seoSettingsSchema.safeParse(settings);
  const inputClass =
    "mt-1 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-3 focus-ring";
  return (
    <form action={action} className="space-y-6">
      <input
        type="hidden"
        name="payload"
        value={JSON.stringify({
          revision: state.revision ?? initial.revision,
          settings,
        })}
      />
      <fieldset disabled={pending} className="dashboard-panel space-y-5 p-5">
        <legend className="px-2 text-lg font-bold">{L("Çalışma tercihleri", "Working preferences")}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            {L("Mod", "Mode")}
            <select
              className={inputClass}
              value={settings.mode}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  mode: e.target.value as typeof settings.mode,
                })
              }
            >
              <option value="ASSISTED">{L("Yardımlı — insan onayı gerekir", "Assisted — needs human approval")}</option>
              <option value="MANUAL">{L("Manuel", "Manual")}</option>
            </select>
          </label>
          <label>
            {L("Dil / bölge kodu", "Language / region code")}
            <input
              required
              maxLength={20}
              className={inputClass}
              value={settings.languageCode}
              onChange={(e) =>
                setSettings({ ...settings, languageCode: e.target.value })
              }
              placeholder="tr-TR"
            />
          </label>
          <label>
            {L("Hedef pazarlar (TR, GB)", "Target markets (TR, GB)")}
            <input
              required
              className={inputClass}
              value={settings.targetMarkets.join(",")}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  targetMarkets: e.target.value.toUpperCase().split(","),
                })
              }
            />
            <span className="text-xs">
              {L("İki harfli ülke kodları; virgülle ayırın.", "Two-letter country codes, comma-separated.")}
            </span>
          </label>
        </div>
        <fieldset>
          <legend className="font-bold">{L("Etkin sınavlar", "Active exams")}</legend>
          <p className="my-2 text-sm">
            {L("Canlı veritabanındaki etkin sınav kataloğundan alınır. Seçim olmadan\n            sınav hedeflenmez.", "Taken from the active exam catalogue in the live database. With nothing selected, no exam is targeted.")}
          </p>
          <div className="flex flex-wrap gap-4">
            {exams.length ? (
              exams.map((exam) => (
                <label
                  key={exam.id}
                  className="flex min-h-11 items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={settings.enabledExamIds.includes(exam.id)}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        enabledExamIds: e.target.checked
                          ? [...settings.enabledExamIds, exam.id]
                          : settings.enabledExamIds.filter(
                              (id) => id !== exam.id,
                            ),
                      })
                    }
                  />
                  {exam.name}
                </label>
              ))
            ) : (
              <p>{L("Etkin sınav bulunamadı.", "No active exams found.")}</p>
            )}
          </div>
        </fieldset>
      </fieldset>
      <fieldset disabled={pending} className="dashboard-panel space-y-5 p-5">
        <legend className="px-2 text-lg font-bold">
          {L("AI tercihleri ve gelecekteki sınırlar", "AI preferences and future limits")}
        </legend>
        <p className="text-sm">
          {L("Bu seçimler yalnızca kaydedilir. Faz 1 hiçbir AI çağrısı yapmaz;\n          sağlayıcı adaptörleri ve bütçe muhasebesi sonraki fazda bağlanır. API\n          anahtarı girmeyin.", "These choices are only saved here. Don’t enter an API key; keys are set on the server.")}
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            {L("Sağlayıcı tercihi", "Provider preference")}
            <select
              className={inputClass}
              value={settings.provider}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  provider: e.target.value as typeof settings.provider,
                })
              }
            >
              {["NONE", "OPENAI", "ANTHROPIC", "GOOGLE"].map((value) => (
                <option key={value} value={value}>
                  {value === "NONE" ? L("Yapılandırılmadı", "Not set up") : value}
                </option>
              ))}
            </select>
          </label>
          <label>
            {L("Model adı", "Model name")}
            <input
              maxLength={100}
              className={inputClass}
              value={settings.model}
              onChange={(e) =>
                setSettings({ ...settings, model: e.target.value })
              }
            />
          </label>
          {(
            [
              ["monthlyBudgetUsd", L("Aylık bütçe (USD)", "Monthly budget (USD)"), 10000],
              ["dailyArticleLimit", L("Günlük yayın üst sınırı", "Daily publishing cap"), 20],
              ["weeklyArticleLimit", L("Haftalık yayın üst sınırı", "Weekly publishing cap"), 100],
              ["minimumQualityScore", L("Asgari kalite puanı", "Minimum quality score"), 100],
              ["minimumRelevanceScore", L("Asgari uygunluk puanı", "Minimum relevance score"), 100],
            ] as const
          ).map(([key, label, max]) => (
            <label key={key}>
              {label}
              <input
                required
                type="number"
                min={0}
                max={max}
                step={key === "monthlyBudgetUsd" ? "0.01" : "1"}
                className={inputClass}
                value={settings[key]}
                onChange={(e) =>
                  setSettings({ ...settings, [key]: Number(e.target.value) })
                }
              />
            </label>
          ))}
        </div>
        <p className="text-sm">
          {L("Makale üretimi ve otomatik yayın Otomasyon sayfasındaki anahtarlarla açılır. Görsel üretimi ve otomatik bağlantı ekleme:", "Article writing and auto-publishing are switched on from the Automation page. Image generation and automatic link insertion:")}{" "}
          <strong>{L("henüz kullanılamıyor.", "not available yet.")}</strong>
        </p>
      </fieldset>
      <fieldset
        disabled={pending}
        className="dashboard-panel grid gap-5 p-5 sm:grid-cols-2"
      >
        <legend className="px-2 text-lg font-bold">{L("Hariç tutulanlar", "Exclusions")}</legend>
        {(
          [
            ["excludedKeywords", L("Anahtar kelimeler", "Keywords")],
            ["excludedTopics", L("Konular", "Topics")],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label} {L("(virgülle ayırın)", "(comma-separated)")}
            <textarea
              rows={4}
              maxLength={12000}
              className={inputClass}
              value={settings[key].join(",")}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  [key]: e.target.value ? e.target.value.split(",") : [],
                })
              }
            />
          </label>
        ))}
      </fieldset>
      {!validation.success ? (
        <p role="alert" className="text-sm text-red-700">
          {validation.error.issues[0]?.message}
        </p>
      ) : null}
      {state.message ? (
        <p role={state.status === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      ) : null}
      <button
        disabled={pending || !validation.success}
        className="primary-button"
      >
        {pending ? L("Kaydediliyor…", "Saving…") : L("Ayarları kaydet", "Save settings")}
      </button>
    </form>
  );
}
