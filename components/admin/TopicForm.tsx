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

const CATEGORY_OPTIONS = [
  { value: "", label: "— (kategori yok, ör. YDS/YÖKDİL)" },
  { value: "SPEAKING", label: "Konuşma" },
  { value: "WRITING", label: "Yazma" },
  { value: "READING", label: "Okuma" },
  { value: "LISTENING", label: "Dinleme" },
];

const DIFFICULTY_OPTIONS = [
  { value: "", label: "— (belirtilmemiş)" },
  { value: "Kolay", label: "Kolay" },
  { value: "Orta", label: "Orta" },
  { value: "Zor", label: "Zor" },
];

type Topic = {
  name: string;
  slug: string;
  description: string | null;
  questionCount: number | null;
  category: string | null;
  skillsTested: string | null;
  difficulty: string | null;
  displayOrder: number;
} | null;

export function TopicForm({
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
          <label className="label" htmlFor="slug">Slug (URL)</label>
          <input id="slug" name="slug" required defaultValue={topic?.slug} placeholder="ornek-konu-adi" className="auth-input" onBlur={(e) => { e.currentTarget.value = toSlug(e.currentTarget.value); }} />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="description">{L("Açıklama / Hazırlık İpucu", "Description / preparation tip")}</label>
        <textarea id="description" name="description" rows={5} defaultValue={topic?.description ?? ""} className="auth-input" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="questionCount">{L("Sınavda Soru Sayısı", "Questions in the exam")}</label>
          <input id="questionCount" name="questionCount" type="number" min={0} defaultValue={topic?.questionCount ?? ""} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="category">Beceri Kategorisi</label>
          <select id="category" name="category" defaultValue={topic?.category ?? ""} className="auth-input">
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{locale === "en" ? OPTION_EN[option.label] ?? option.label : option.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="difficulty">{L("Zorluk", "Difficulty")}</label>
          <select id="difficulty" name="difficulty" defaultValue={topic?.difficulty ?? ""} className="auth-input">
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{locale === "en" ? OPTION_EN[option.label] ?? option.label : option.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="skillsTested">{L("Ölçülen Beceriler (virgülle ayırın)", "Skills tested (comma-separated)")}</label>
          <input id="skillsTested" name="skillsTested" defaultValue={topic?.skillsTested ?? ""} placeholder={L("Telaffuz, Akıcılık", "Pronunciation, Fluency")} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="displayOrder">{L("Sıralama", "Order")}</label>
          <input id="displayOrder" name="displayOrder" type="number" defaultValue={topic?.displayOrder ?? 0} className="auth-input" />
        </div>
      </div>

      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "idle" && state.message ? <p className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}

      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Konuyu Kaydet", "Save topic")}</button>
    </form>
  );
}
