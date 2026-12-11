"use client";

import { useActionState, useState } from "react";
import type { AdminFormState } from "@/app/actions/admin-testimonials";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** English option labels, keyed by the Turkish label; stored values don't change. */
const OPTION_EN: Record<string, string> = {
  "Çeviri & Dil Bilgisi (YDS/YÖKDİL)": "Translation & grammar (YDS/YÖKDİL)", "Akademik Beceriler (IELTS/TOEFL/PTE)": "Academic skills (IELTS/TOEFL/PTE)",
  "Çoktan Seçmeli": "Multiple choice", "Dinleme (Çoktan Seçmeli)": "Listening (multiple choice)", "Çeviri: İngilizce → Türkçe": "Translation: English → Turkish", "Çeviri: Türkçe → İngilizce": "Translation: Turkish → English",
  "Cümle Tamamlama": "Sentence completion", "Paragraf Tamamlama": "Paragraph completion", "Okuduğunu Anlama": "Reading comprehension", "Anlamda En Yakın Cümle": "Closest meaning", "Yazma (öğretmen tarafından değerlendirilir)": "Writing (marked by a teacher)",
  Kolay: "Easy", Orta: "Medium", Zor: "Hard", "Beceri (Skill)": "Skill", "Alt Beceri (Subskill)": "Subskill", "Konu (Topic)": "Topic",
  "— (kategori yok, ör. YDS/YÖKDİL)": "— (no category, e.g. YDS/YÖKDİL)", Konuşma: "Speaking", Yazma: "Writing", Okuma: "Reading", Dinleme: "Listening", "— (belirtilmemiş)": "— (not set)",
};
const initialState: AdminFormState = { status: "idle" };

const FAMILY_OPTIONS = [
  { value: "TRANSLATION_GRAMMAR", label: "Çeviri & Dil Bilgisi (YDS/YÖKDİL)" },
  { value: "ACADEMIC_SKILLS", label: "Akademik Beceriler (IELTS/TOEFL/PTE)" },
];

const TYPE_OPTIONS = [
  { value: "MCQ", label: "Çoktan Seçmeli" },
  { value: "LISTENING_MCQ", label: "Dinleme (Çoktan Seçmeli)" },
  { value: "CLOZE", label: "Cloze Test" },
  { value: "TRANSLATION_EN_TR", label: "Çeviri: İngilizce → Türkçe" },
  { value: "TRANSLATION_TR_EN", label: "Çeviri: Türkçe → İngilizce" },
  { value: "SENTENCE_COMPLETION", label: "Cümle Tamamlama" },
  { value: "PARAGRAPH_COMPLETION", label: "Paragraf Tamamlama" },
  { value: "READING_COMPREHENSION", label: "Okuduğunu Anlama" },
  { value: "RESTATEMENT", label: "Anlamda En Yakın Cümle" },
  { value: "WRITING_TASK", label: "Yazma (öğretmen tarafından değerlendirilir)" },
];

const MANUAL_GRADING_TYPES = ["WRITING_TASK"];

const DIFFICULTY_OPTIONS = [
  { value: "KOLAY", label: "Kolay" },
  { value: "ORTA", label: "Orta" },
  { value: "ZOR", label: "Zor" },
];

type Question = {
  examFamily: string;
  examTypeId: string | null;
  topic: { slug: string };
  secondaryTopicIds: string[];
  questionType: string;
  difficulty: string;
  prompt: string;
  passageText: string | null;
  audioUrl: string | null;
  options: unknown;
  correctAnswer: string | null;
  explanation: string | null;
  tags: string[];
  isActive: boolean;
} | null;

export function DiagnosticQuestionForm({
  question,
  exams,
  topicSlugById,
  action,
}: {
  question: Question;
  exams: { id: string; name: string }[];
  topicSlugById: Record<string, string>;
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(action, initialState);
  const options = Array.isArray(question?.options) ? (question!.options as string[]) : [];
  const secondarySlugs = (question?.secondaryTopicIds ?? []).map((id) => topicSlugById[id]).filter(Boolean).join(", ");
  const [questionType, setQuestionType] = useState(question?.questionType ?? "MCQ");
  const isManuallyGraded = MANUAL_GRADING_TYPES.includes(questionType);

  return (
    <form action={formAction} className="dashboard-panel space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="examFamily">{L("Sınav Ailesi", "Exam family")}</label>
          <select id="examFamily" name="examFamily" defaultValue={question?.examFamily ?? "TRANSLATION_GRAMMAR"} className="auth-input">
            {FAMILY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{locale === "en" ? OPTION_EN[o.label] ?? o.label : o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="examTypeId">{L("Sınav (opsiyonel, boş=tüm aile)", "Exam (optional, blank = whole family)")}</label>
          <select id="examTypeId" name="examTypeId" defaultValue={question?.examTypeId ?? ""} className="auth-input">
            <option value="">—</option>
            {exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="difficulty">{L("Zorluk", "Difficulty")}</label>
          <select id="difficulty" name="difficulty" defaultValue={question?.difficulty ?? "ORTA"} className="auth-input">
            {DIFFICULTY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{locale === "en" ? OPTION_EN[o.label] ?? o.label : o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="topicSlug">Ana Konu (slug)</label>
          <input id="topicSlug" name="topicSlug" required defaultValue={question?.topic.slug} placeholder="edilgen-cati" className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="secondaryTopicSlugs">{L("İkincil Konular (slug, virgülle)", "Secondary topics (slugs, comma-separated)")}</label>
          <input id="secondaryTopicSlugs" name="secondaryTopicSlugs" defaultValue={secondarySlugs} placeholder="zamanlar" className="auth-input" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="questionType">{L("Soru Türü", "Question type")}</label>
        <select id="questionType" name="questionType" value={questionType} onChange={(e) => setQuestionType(e.target.value)} className="auth-input">
          {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{locale === "en" ? OPTION_EN[o.label] ?? o.label : o.label}</option>)}
        </select>
      </div>

      {questionType === "LISTENING_MCQ" ? (
        <div>
          <label className="label" htmlFor="audioUrl">{L("Ses Dosyası URL&apos;si", "Audio file URL")}</label>
          <input id="audioUrl" name="audioUrl" type="url" defaultValue={question?.audioUrl ?? ""} placeholder="https://…" className="auth-input" />
        </div>
      ) : null}

      <div>
        <label className="label" htmlFor="passageText">{L("Okuma Parçası (opsiyonel)", "Reading passage (optional)")}</label>
        <textarea id="passageText" name="passageText" rows={3} defaultValue={question?.passageText ?? ""} className="auth-input" />
      </div>

      <div>
        <label className="label" htmlFor="prompt">{L("Soru Metni", "Question text")}</label>
        <textarea id="prompt" name="prompt" required rows={3} defaultValue={question?.prompt} className="auth-input" />
      </div>

      {isManuallyGraded ? (
        <p className="rounded-xl bg-[color:var(--brand-soft)] px-4 py-3 text-sm text-[color:var(--foreground)]">
          {L("Bu soru türü serbest metin cevabı alır ve seçenek gerektirmez — öğrenci cevabı, Seviye Tespit Değerlendirmeleri sayfasından bir öğretmen tarafından puanlanır.", "This question type takes a free-text answer and needs no options — a teacher marks the student's answer on the Placement marking page.")}
        </p>
      ) : (
        <>
          <div>
            <label className="label" htmlFor="optionsRaw">{L("Seçenekler (her satıra bir tane, tam 4 satır)", "Options (one per line, exactly 4 lines)")}</label>
            <textarea id="optionsRaw" name="optionsRaw" required rows={4} defaultValue={options.join("\n")} className="auth-input font-mono text-sm" />
          </div>

          <div>
            <label className="label" htmlFor="correctIndex">{L("Doğru Seçenek", "Correct option")}</label>
            <select id="correctIndex" name="correctIndex" defaultValue={question?.correctAnswer ?? "0"} className="auth-input">
              <option value="0">A</option>
              <option value="1">B</option>
              <option value="2">C</option>
              <option value="3">D</option>
            </select>
          </div>
        </>
      )}

      <div>
        <label className="label" htmlFor="explanation">{L("Açıklama", "Explanation")}</label>
        <textarea id="explanation" name="explanation" rows={3} defaultValue={question?.explanation ?? ""} className="auth-input" />
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-[color:var(--foreground)]">
        <input type="checkbox" name="isActive" defaultChecked={question?.isActive ?? false} className="size-4" /> {L("Aktif (öğrencilere gösterilir)", "Active (shown to students)")}
      </label>

      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "idle" && state.message ? <p className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}

      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Soruyu Kaydet", "Save question")}</button>
    </form>
  );
}
