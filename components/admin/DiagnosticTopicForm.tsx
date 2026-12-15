"use client";

import { useActionState } from "react";
import type { AdminFormState } from "@/app/actions/admin-testimonials";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { toSlug } from "@/lib/slug";

/** English option labels, keyed by the Turkish label; stored values don't change. */
const OPTION_EN: Record<string, string> = {
  "Çeviri & Dil Bilgisi (YDS/YÖKDİL)": "Translation & grammar (YDS/YÖKDİL)", "Akademik Beceriler (IELTS/TOEFL/PTE)": "Academic skills (IELTS/TOEFL/PTE)",
  "Çoktan Seçmeli": "Multiple choice", "Dinleme (Çoktan Seçmeli)": "Listening (multiple choice)", "Çeviri: İngilizce → Türkçe": "Translation: English → Turkish", "Çeviri: Türkçe → İngilizce": "Translation: Turkish → English",
  "Cümle Tamamlama": "Sentence completion", "Paragraf Tamamlama": "Paragraph completion", "Okuduğunu Anlama": "Reading comprehension", "Anlamda En Yakın Cümle": "Closest meaning", "Yazma (öğretmen tarafından değerlendirilir)": "Writing (marked by a teacher)",
  Kolay: "Easy", Orta: "Medium", Zor: "Hard", "Beceri (Skill)": "Skill", "Alt Beceri (Subskill)": "Subskill", "Konu (Topic)": "Topic",
  "— (kategori yok, ör. YDS/YÖKDİL)": "— (no category, e.g. YDS/YÖKDİL)", Konuşma: "Speaking", Yazma: "Writing", Okuma: "Reading", Dinleme: "Listening", "— (belirtilmemiş)": "— (not set)",
};
const initialState: AdminFormState = { status: "idle" };

const KIND_OPTIONS = [
  { value: "SKILL", label: "Beceri (Skill)" },
  { value: "SUBSKILL", label: "Alt Beceri (Subskill)" },
  { value: "TOPIC", label: "Konu (Topic)" },
];

const FAMILY_OPTIONS = [
  { value: "ACADEMIC_SKILLS", label: "Akademik Beceriler (IELTS/TOEFL/PTE)" },
  { value: "TRANSLATION_GRAMMAR", label: "Çeviri & Dil Bilgisi (YDS/YÖKDİL)" },
];

type Topic = {
  slug: string;
  name: string;
  kind: string;
  examFamilies: string[];
  parent: { slug: string } | null;
  importanceWeight: number;
  estimatedMinutes: number | null;
  description: string | null;
  displayOrder: number;
  dependsOn: { dependsOnTopic: { slug: string } }[];
} | null;

export function DiagnosticTopicForm({
  topic,
  action,
}: {
  topic: Topic;
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="dashboard-panel space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">{L("Konu Adı", "Topic name")}</label>
          <input id="name" name="name" required defaultValue={topic?.name} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="slug">Slug</label>
          <input id="slug" name="slug" required defaultValue={topic?.slug} placeholder="edilgen-cati" className="auth-input" onBlur={(e) => { e.currentTarget.value = toSlug(e.currentTarget.value); }} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="kind">{L("Tür", "Type")}</label>
          <select id="kind" name="kind" defaultValue={topic?.kind ?? "TOPIC"} className="auth-input">
            {KIND_OPTIONS.map((o) => <option key={o.value} value={o.value}>{locale === "en" ? OPTION_EN[o.label] ?? o.label : o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="parentSlug">{L("Üst Konu (opsiyonel, slug)", "Parent topic (optional, slug)")}</label>
          <input id="parentSlug" name="parentSlug" defaultValue={topic?.parent?.slug ?? ""} placeholder="dil-bilgisi" className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="importanceWeight">{L("Önem Ağırlığı (1-5)", "Importance weight (1-5)")}</label>
          <input id="importanceWeight" name="importanceWeight" type="number" min={1} max={5} defaultValue={topic?.importanceWeight ?? 1} className="auth-input" />
        </div>
      </div>

      <fieldset>
        <legend className="label">{L("Sınav Ailesi", "Exam family")}</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {FAMILY_OPTIONS.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" name="examFamilies" value={o.value} defaultChecked={topic?.examFamilies?.includes(o.value) ?? o.value === "TRANSLATION_GRAMMAR"} className="size-4" />
              {locale === "en" ? OPTION_EN[o.label] ?? o.label : o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="description">{L("Açıklama (öğrenciye gösterilir)", "Description (shown to students)")}</label>
        <textarea id="description" name="description" rows={3} defaultValue={topic?.description ?? ""} className="auth-input" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="estimatedMinutes">{L("Tahmini Çalışma Süresi (dk)", "Estimated study time (min)")}</label>
          <input id="estimatedMinutes" name="estimatedMinutes" type="number" min={0} defaultValue={topic?.estimatedMinutes ?? ""} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="displayOrder">{L("Sıralama", "Order")}</label>
          <input id="displayOrder" name="displayOrder" type="number" defaultValue={topic?.displayOrder ?? 0} className="auth-input" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="dependsOnSlugs">{L("Ön Koşul Konular (slug, virgülle ayırın)", "Prerequisite topics (slugs, comma-separated)")}</label>
        <input
          id="dependsOnSlugs"
          name="dependsOnSlugs"
          defaultValue={topic?.dependsOn?.map((d) => d.dependsOnTopic.slug).join(", ") ?? ""}
          placeholder="zamanlar"
          className="auth-input"
        />
        <p className="mt-1 text-xs text-[color:var(--muted)]">{L("Öğrenci bu konuları önce tamamlamalı.", "The student must finish these topics first.")}</p>
      </div>

      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "idle" && state.message ? <p className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}

      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Konuyu Kaydet", "Save topic")}</button>
    </form>
  );
}
