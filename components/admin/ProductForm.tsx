"use client";

import { useActionState, useState } from "react";
import type { AdminFormState } from "@/app/actions/admin-testimonials";
import { toSlug } from "@/lib/slug";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: AdminFormState = { status: "idle" };

const CATEGORY_OPTIONS = (L: (tr: string, en: string) => string) => [
  { value: "PREP_GROUP", label: L("Hazırlık Grubu", "Prep group") },
  { value: "MOCK_CAMP", label: L("Soru & Deneme Kampı", "Question & mock camp") },
  { value: "STUDY_PACKAGE", label: L("Çalışma Paketi", "Study package") },
  { value: "TRANSLATION_SUPPORT", label: L("Akademik Çeviri", "Academic translation") },
  { value: "BOOK", label: L("Kitap", "Book") },
  { value: "PLAN", label: L("Deneme Sınavı Planı", "Mock exam plan") },
];

const LEVEL_OPTIONS = (L: (tr: string, en: string) => string) => [
  { value: "", label: "—" },
  { value: "BEGINNER_TO_ADVANCED", label: L("Sıfırdan İleriye", "Beginner to advanced") },
  { value: "INTERMEDIATE_ADVANCED", label: L("Orta ve İleri Düzeyi", "Intermediate and advanced") },
  { value: "JUNIOR", label: L("Başlangıç", "Beginner") },
  { value: "SENIOR", label: L("İleri Seviye", "Advanced") },
];

type Product = {
  slug: string; title: string; subtitle: string | null; category: string;
  examTypeId: string | null; level: string | null; posterImageUrl: string | null;
  badgeLabel: string | null; basePrice: unknown; salePrice: unknown;
  isPublished: boolean; isFeatured: boolean; displayOrder: number;
  shortDescription: string | null; description: string | null;
  planTier?: string | null; accessMonths?: number | null;
  course: { deliveryFormat: string; syllabusSummary: string | null; isSpeakingClub?: boolean } | null;
  book: { author: string; format: string; pageCount: number | null; isbn: string | null; digitalFileUrl: string | null } | null;
} | null;

export function ProductForm({
  exams,
  product,
  action,
}: {
  exams: { id: string; name: string }[];
  product: Product;
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [category, setCategory] = useState(product?.category ?? "PREP_GROUP");

  return (
    <form action={formAction} className="panel space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="title">{L("Başlık", "Title")}</label>
          <input id="title" name="title" required defaultValue={product?.title} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="slug">Slug (URL)</label>
          <input id="slug" name="slug" required defaultValue={product?.slug} placeholder="ornek-paket-adi" className="auth-input" onBlur={(e) => { e.currentTarget.value = toSlug(e.currentTarget.value); }} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="subtitle">{L("Alt Başlık (opsiyonel)", "Subtitle (optional)")}</label>
        <input id="subtitle" name="subtitle" defaultValue={product?.subtitle ?? ""} className="auth-input" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="category">{L("Kategori", "Category")}</label>
          <select id="category" name="category" value={category} onChange={(event) => setCategory(event.target.value)} className="auth-input">
            {CATEGORY_OPTIONS(L).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="examTypeId">{L("Sınav", "Exam")}</label>
          <select id="examTypeId" name="examTypeId" defaultValue={product?.examTypeId ?? ""} className="auth-input">
            <option value="">—</option>
            {exams.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="level">{L("Seviye", "Level")}</label>
          <select id="level" name="level" defaultValue={product?.level ?? ""} className="auth-input">
            {LEVEL_OPTIONS(L).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label className="label" htmlFor="basePrice">{L("Liste Fiyatı (TL)", "List price (TL)")}</label>
          <input id="basePrice" name="basePrice" type="number" step="0.01" required defaultValue={product ? String(product.basePrice) : ""} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="salePrice">{L("Satış Fiyatı (TL)", "Sale price (TL)")}</label>
          <input id="salePrice" name="salePrice" type="number" step="0.01" required defaultValue={product ? String(product.salePrice) : ""} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="badgeLabel">{L("Rozet (opsiyonel)", "Badge (optional)")}</label>
          <input id="badgeLabel" name="badgeLabel" defaultValue={product?.badgeLabel ?? "Özel İndirim 🔥"} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="displayOrder">{L("Sıralama", "Order")}</label>
          <input id="displayOrder" name="displayOrder" type="number" defaultValue={product?.displayOrder ?? 0} className="auth-input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="shortDescription">{L("Kısa Açıklama", "Short description")}</label>
        <input id="shortDescription" name="shortDescription" defaultValue={product?.shortDescription ?? ""} className="auth-input" aria-describedby="shortDescription-hint" placeholder={L("Örn. 40 tam deneme, açıklamalı çözümlerle", "e.g. 40 full mocks with worked solutions")} />
        <p id="shortDescription-hint" className="mt-1 text-xs text-[color:var(--muted)]">{L("Ana sayfa ve katalog kartlarında görünür. İçinde ne olduğunu tek cümleyle yaz (soru/deneme sayısı, seviye, format).", "Shown on the home page and catalogue cards. Say what's inside in one sentence (number of questions/mocks, level, format).")}</p>
      </div>
      <div>
        <label className="label" htmlFor="description">{L("Detaylı Açıklama", "Detailed description")}</label>
        <textarea id="description" name="description" rows={4} defaultValue={product?.description ?? ""} className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="diagnosticTopicSlugs">{L("Seviye Tespit Konuları (slug, virgülle ayırın)", "Placement topics (slugs, comma-separated)")}</label>
        <input id="diagnosticTopicSlugs" name="diagnosticTopicSlugs" placeholder="edilgen-cati, ceviri-tr-en" className="auth-input" />
        <p className="mt-1 text-xs text-[color:var(--muted)]">{L("Bu ürün, seçilen konularda zayıf çıkan öğrencilere önerilir (grup dersi paketleri dahil).", "This product is suggested to students who are weak in the chosen topics (group lesson packages included).")}</p>
      </div>

      {category === "PLAN" ? (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[color:var(--border)] p-4 sm:grid-cols-2">
          <p className="col-span-full text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">Plan Bilgileri</p>
          <div>
            <label className="label" htmlFor="planTier">{L("Plan seviyesi", "Plan level")}</label>
            <select id="planTier" name="planTier" required defaultValue={product?.planTier ?? "BASLANGIC"} className="auth-input">
              <option value="BASLANGIC">{L("Başlangıç", "Starter")}</option>
              <option value="CIRAK">Pro</option>
              <option value="UZMAN">Premium</option>
              <option value="AILE">{L("Aile (birden fazla ESOL seviyesi)", "Family (several ESOL levels)")}</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="accessMonths">{L("Erişim süresi (ay)", "Access period (months)")}</label>
            <input id="accessMonths" name="accessMonths" type="number" min={1} max={36} defaultValue={product?.accessMonths ?? ""} placeholder={L("Başlangıç 1 · Pro 4 · Premium 4 · Aile 12", "Starter 1 · Pro 4 · Premium 4 · Family 12")} className="auth-input" />
          </div>
          <p className="col-span-full text-xs text-[color:var(--muted)]">{L("Planın hangi özellikleri açtığı sabittir (lib/plans.ts); burada yalnızca fiyat ve süre değiştirilir.", "Which features a plan unlocks is fixed (lib/plans.ts); only price and duration are changed here.")}</p>
        </div>
      ) : category === "BOOK" ? (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[color:var(--border)] p-4 sm:grid-cols-2">
          <p className="col-span-full text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">Kitap Bilgileri</p>
          <div>
            <label className="label" htmlFor="author">{L("Yazar", "Author")}</label>
            <input id="author" name="author" defaultValue={product?.book?.author ?? "Netfener Hoca"} className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="format">Format</label>
            <select id="format" name="format" defaultValue={product?.book?.format ?? "PDF"} className="auth-input">
              <option value="PDF">{L("Dijital (PDF)", "Digital (PDF)")}</option>
              <option value="PRINT">{L("Basılı", "Printed")}</option>
              <option value="PRINT_AND_PDF">{L("Basılı + Dijital", "Printed + digital")}</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pageCount">{L("Sayfa Sayısı", "Pages")}</label>
            <input id="pageCount" name="pageCount" type="number" defaultValue={product?.book?.pageCount ?? ""} className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="isbn">ISBN (opsiyonel)</label>
            <input id="isbn" name="isbn" defaultValue={product?.book?.isbn ?? ""} className="auth-input" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[color:var(--border)] p-4 sm:grid-cols-2">
          <p className="col-span-full text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">Kurs Bilgileri</p>
          <div>
            <label className="label" htmlFor="deliveryFormat">{L("Sunum Şekli", "Delivery")}</label>
            <select id="deliveryFormat" name="deliveryFormat" defaultValue={product?.course?.deliveryFormat ?? "HYBRID"} className="auth-input">
              <option value="HYBRID">{L("Kayıtlı + Canlı Ders", "Recorded + live")}</option>
              <option value="RECORDED_ONLY">{L("Sadece Kayıtlı", "Recorded only")}</option>
              <option value="LIVE_ONLY">{L("Sadece Canlı", "Live only")}</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="syllabusSummary">{L("Müfredat Özeti", "Syllabus summary")}</label>
            <textarea id="syllabusSummary" name="syllabusSummary" rows={3} maxLength={2000} defaultValue={product?.course?.syllabusSummary ?? ""} className="auth-input min-h-24 py-3" />
          </div>
          <label className="col-span-full flex items-center gap-2 text-sm font-semibold text-[color:var(--foreground)]">
            <input type="checkbox" name="isSpeakingClub" defaultChecked={product?.course?.isSpeakingClub ?? false} className="size-4" /> {L("Konuşma kulübü (Premium planının ücretsiz konuşma kulübü hakkı bu gruplarda kullanılır)", "Speaking club (the Premium plan's free speaking club sessions are used in these groups)")}
          </label>
        </div>
      )}

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-semibold text-[color:var(--foreground)]">
          <input type="checkbox" name="isPublished" defaultChecked={product?.isPublished ?? true} className="size-4" /> {L("Yayında", "Published")}
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-[color:var(--foreground)]">
          <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="size-4" /> {L("Öne Çıkan", "Featured")}
        </label>
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Kaydet", "Save")}</button>
    </form>
  );
}
