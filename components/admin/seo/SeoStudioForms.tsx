"use client";
import { SeoForm } from "./SeoForm";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  type StudioState,
  createSeoDraftAction,
  saveStudioAction,
} from "@/app/actions/admin-seo-studio";
import { INTENT_LABELS, INTENT_LABELS_EN } from "@/lib/seo/keywords";
import type { Brand, StudioBrief, DraftContent } from "@/lib/seo/studio";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
const field =
  "mt-1 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-3 focus-ring";
const initial: StudioState = { ok: false, message: "" };
function payload(mode: string, input: unknown) {
  const f = new FormData();
  f.set("mode", mode);
  f.set("payload", JSON.stringify(input));
  return f;
}
export function CreateSeoDraftButton({ keywordId }: { keywordId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(
    createSeoDraftAction,
    initial,
  );
  return (
    <SeoForm pending={pending} onSave={action}>
      <input type="hidden" name="keywordId" value={keywordId} />
      <button disabled={pending} className="primary-button">
        {pending ? L("Açılıyor…", "Opening…") : L("Brief oluştur / aç", "Create / open brief")}
      </button>
      <p role="status">{state.message}</p>
      {state.id ? (
        <Link className="ghost-button" href={`/admin/seo/studio/${state.id}`}>
          {L("Makale çalışma alanını aç", "Open the article workspace")}
        </Link>
      ) : null}
    </SeoForm>
  );
}
export function SeoBrandForm({
  initial: settings,
}: {
  initial: { revision: number; brand: Brand };
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(saveStudioAction, initial);
  return (
    <SeoForm
      pending={pending}
      key={settings.revision}
      onSave={(f) =>
        action(
          payload("brand", {
            revision: settings.revision,
            brand: {
              audience: f.get("audience"),
              voice: f.get("voice"),
              rules: f.get("rules"),
            },
          }),
        )
      }
      className="space-y-4"
    >
      <p className="text-sm">
        {L("Bu alanlar kopyalanabilir ChatGPT istemine eklenir. Öğrenci bilgileri\n        veya gizli veriler yazmayın.", "These fields go into the copyable ChatGPT prompt. Don’t enter student details or confidential data.")}
      </p>
      {(
        [
          ["audience", L("Hedef kitle", "Target audience"), 2000],
          ["voice", L("Marka dili ve üslubu", "Brand voice and tone"), 2000],
          ["rules", L("Editoryal kurallar", "Editorial rules"), 4000],
        ] as const
      ).map(([name, label, max]) => (
        <label className="block" key={name}>
          {label}
          <textarea
            aria-label={label}
            name={name}
            rows={3}
            maxLength={max}
            required={name !== "rules"}
            minLength={name !== "rules" ? 5 : undefined}
            defaultValue={settings.brand[name]}
            className={field}
          />
        </label>
      ))}
      <button className="primary-button" disabled={pending}>
        {pending ? L("Kaydediliyor…", "Saving…") : L("Marka profilini kaydet", "Save brand profile")}
      </button>
      <p role="status">{state.message}</p>
    </SeoForm>
  );
}
export function SeoBriefForm({
  id,
  revision,
  brief,
  ready,
  catalogue,
}: {
  id: string;
  revision: number;
  brief: StudioBrief;
  ready: boolean;
  catalogue: { id: string; title: string; url: string; access: string }[];
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(saveStudioAction, initial);
  const fields = [
    ["primaryKeyword", L("Ana konu / anahtar kelime", "Main topic / keyword"), 160, 1],
    ["languageCode", L("Yazı dili", "Post language"), 20, 1],
    ["market", L("Hedef ülke kodu", "Target country code"), 2, 1],
    ["reader", L("Hedef okuyucu", "Target reader"), 1000, 2],
    ["problem", L("Öğrencinin sorunu", "The student’s problem"), 1000, 2],
    ["goal", L("Öğrenme hedefi", "Learning goal"), 1000, 2],
    ["title", L("Çalışma başlığı", "Working title"), 160, 1],
    ["secondaryKeywords", L("İkincil anahtar kelimeler", "Secondary keywords"), 1500, 2],
    ["alternativeTitles", L("Alternatif başlıklar", "Alternative titles"), 1500, 2],
    ["outline", L("Bölüm planı (her satıra bir başlık)", "Section plan (one heading per line)"), 6000, 5],
    ["questions", L("Yanıtlanacak sorular", "Questions to answer"), 3000, 3],
    ["differentiation", L("Özgün katkı ve örnekler", "Original contribution and examples"), 2000, 3],
    ["sources", L("Kaynaklar ve doğrulama notları", "Sources and fact-check notes"), 5000, 4],
    ["ctaText", L("Önerilen sonraki adım metni", "Suggested next-step text"), 250, 1],
  ] as const;
  return (
    <SeoForm
      pending={pending}
      key={revision}
      onSave={(f) => {
        const values = Object.fromEntries(
          fields.map(([name]) => [name, String(f.get(name) || "")]),
        );
        action(
          payload("brief", {
            id,
            revision,
            ready: f.get("ready") === "on",
            brief: {
              ...values,
              intent: f.get("intent"),
              ctaItemId: f.get("ctaItemId"),
              minWords: Number(f.get("minWords")),
              maxWords: Number(f.get("maxWords")),
            },
          }),
        );
      }}
      className="space-y-4"
    >
      <p className="text-sm">
        {L("Önce okuyucu ihtiyacını ve kaynakları belirleyin. Hazır işaretlemeden\n        eksik briefi kaydedebilirsiniz.", "Set the reader’s need and the sources first. You can save an incomplete brief without marking it ready.")}
      </p>
      <p className="text-sm">
        <strong>{L("Özgün katkı için kendinize sorun:", "For originality, ask yourself:")}</strong>{" "}
        {L("Netfener, şu an arama sonuçlarında bulunmayan neyi sunabilir? Örnekler: etkileşimli pratik, seviye tespiti, deneme sınavı, örnek sorular, öğretmen açıklaması, indirilebilir materyal, çalışma planı, ilerleme takibi. “Özgün katkı” alanına yazın.", "What can Netfener offer that isn’t in the search results now? Examples: interactive practice, a level test, a mock exam, sample questions, a teacher’s explanation, downloadable material, a study plan, progress tracking. Write it in the “Original contribution” field.")}
      </p>
      {fields.map(([name, label, max, rows]) => (
        <label key={name} className="block">
          {label}
          {rows === 1 ? (
            <input
              className={field}
              aria-label={label}
              name={name}
              maxLength={max}
              defaultValue={brief[name]}
            />
          ) : (
            <textarea
              className={field}
              aria-label={label}
              name={name}
              rows={rows}
              maxLength={max}
              defaultValue={brief[name]}
            />
          )}
        </label>
      ))}
      <label className="block">
        {L("Arama amacı", "Search intent")}
        <select
          aria-label={L("Arama amacı", "Search intent")}
          name="intent"
          defaultValue={brief.intent}
          className={field}
        >
          {Object.entries(locale === "en" ? INTENT_LABELS_EN : INTENT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        {L("Mevcut Netfener sayfası (isteğe bağlı, ilk 200 kayıt)", "Existing Netfener page (optional, first 200 records)")}
        <select
          aria-label={L("Mevcut Netfener sayfası", "Existing Netfener page")}
          name="ctaItemId"
          defaultValue={brief.ctaItemId}
          className={field}
        >
          <option value="">{L("Bağlantı önerme", "Don’t suggest a link")}</option>
          {catalogue.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} · {c.access}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          {L("En az kelime", "Minimum words")}
          <input
            className={field}
            type="number"
            min={100}
            max={5000}
            name="minWords"
            defaultValue={brief.minWords}
            required
          />
        </label>
        <label>
          {L("En çok kelime", "Maximum words")}
          <input
            className={field}
            type="number"
            min={100}
            max={10000}
            name="maxWords"
            defaultValue={brief.maxWords}
            required
          />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="ready" defaultChecked={ready} />
        {L("Brief tamamlandı; taslak yazmaya hazır", "Brief complete; ready for drafting")}
      </label>
      <button className="primary-button" disabled={pending}>
        {pending ? L("Kaydediliyor…", "Saving…") : L("Briefi kaydet", "Save brief")}
      </button>
      <p role="status">{state.message}</p>
    </SeoForm>
  );
}
export function SeoManualPrompt({ text }: { text: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [message, setMessage] = useState("");
  return (
    <div className="space-y-3">
      <ol className="list-decimal space-y-2 pl-5">
        <li>{L("İstemi kopyalayıp ChatGPT’ye yapıştırın.", "Copy the prompt and paste it into ChatGPT.")}</li>
        <li>{L("Üretilen yazıyı ve kaynakları kontrol edin.", "Check the generated post and its sources.")}</li>
        <li>
          {L("Yalnızca MAKALE bölümünü aşağıdaki metin alanına, diğer alanları ayrı\n          kutulara yapıştırın.", "Paste only the ARTICLE part into the text area below, and the other parts into their own boxes.")}
        </li>
      </ol>
      <label className="block">
        {L("ChatGPT için hazır istem", "Ready prompt for ChatGPT")}
        <textarea
          aria-label={L("ChatGPT için hazır istem", "Ready prompt for ChatGPT")}
          readOnly
          value={text}
          rows={9}
          className={field}
        />
      </label>
      <button
        type="button"
        className="ghost-button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setMessage(L("İstem kopyalandı.", "Prompt copied."));
          } catch {
            setMessage(L("Otomatik kopyalanamadı. Metni seçip elle kopyalayın.", "Couldn’t copy automatically. Select the text and copy it by hand."));
          }
        }}
      >
        {L("İstemi kopyala", "Copy prompt")}
      </button>
      <p role="status">{message}</p>
      <p className="text-sm">
        {L("API çağrısı yapılmaz. ChatGPT’ye hiçbir veri otomatik gönderilmez.", "No API call is made. Nothing is sent to ChatGPT automatically.")}
      </p>
    </div>
  );
}
export function SeoArticleForm({
  id,
  revision,
  postUpdatedAt,
  post,
}: {
  id: string;
  revision: number;
  postUpdatedAt: string;
  post: DraftContent;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(saveStudioAction, initial);
  const fields = [
    ["title", L("Makale başlığı", "Article title"), 160, 1],
    ["slug", L("URL kısa adı", "URL slug"), 160, 1],
    ["excerpt", L("Kısa özet", "Short summary"), 300, 3],
    ["seoTitle", L("SEO başlığı", "SEO title"), 160, 1],
    ["seoDescription", L("SEO açıklaması", "SEO description"), 300, 3],
    ["content", L("Makale metni (ChatGPT’den buraya yapıştırın)", "Article text (paste from ChatGPT here)"), 100000, 22],
  ] as const;
  return (
    <SeoForm
      pending={pending}
      key={`${revision}:${postUpdatedAt}`}
      onSave={(f) =>
        action(
          payload("content", {
            id,
            revision,
            postUpdatedAt,
            post: Object.fromEntries(
              fields.map(([name]) => [name, String(f.get(name) || "")]),
            ),
          }),
        )
      }
      className="space-y-4"
    >
      <p className="text-sm">
        {L("Düz metin kullanın; başlıkları ayrı satıra yazın ve paragrafları boş\n        satırla ayırın. Kaydetmek yayınlamaz.", "Use plain text; put headings on their own line and separate paragraphs with a blank line. Saving doesn’t publish.")}
      </p>
      {fields.map(([name, label, max, rows]) => (
        <label className="block" key={name}>
          {label}
          {rows === 1 ? (
            <input
              className={field}
              aria-label={label}
              name={name}
              defaultValue={post[name]}
              maxLength={max}
              required={name === "title" || name === "slug"}
              pattern={name === "slug" ? "[a-z0-9-]{3,160}" : undefined}
            />
          ) : (
            <textarea
              className={field}
              aria-label={label}
              name={name}
              rows={rows}
              maxLength={max}
              defaultValue={post[name]}
            />
          )}
        </label>
      ))}
      <button className="primary-button" disabled={pending}>
        {pending ? L("Kaydediliyor…", "Saving…") : L("Taslağı ve metaverileri kaydet", "Save draft and metadata")}
      </button>
      <p role="status">{state.message}</p>
    </SeoForm>
  );
}
export function SeoReviewForm({
  id,
  revision,
  postUpdatedAt,
  eligible,
}: {
  id: string;
  revision: number;
  postUpdatedAt: string;
  eligible: boolean;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(saveStudioAction, initial);
  return (
    <SeoForm
      pending={pending}
      key={revision}
      className="space-y-3"
      onSave={(f) =>
        action(
          payload("review", {
            id,
            revision,
            postUpdatedAt,
            factsChecked: f.get("factsChecked") === "on",
          }),
        )
      }
    >
      <label className="flex items-start gap-2">
        <input type="checkbox" name="factsChecked" required className="mt-1" />
        {L("Kaydedilmiş yazının sınav bilgilerini, örneklerini, cevaplarını ve\n        kaynaklarını kontrol ettim.", "I checked the saved post’s exam details, examples, answers and sources.")}
      </label>
      <button className="primary-button" disabled={pending || !eligible}>
        {pending ? L("Kaydediliyor…", "Saving…") : L("Editör incelemesini kaydet", "Save editor review")}
      </button>
      <p role="status">{state.message}</p>
    </SeoForm>
  );
}
