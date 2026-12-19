"use client";

import { useActionState, useMemo, useState } from "react";
import { Gift } from "lucide-react";
import type { GrantFormState } from "@/app/actions/admin-grants";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

type Option = { id: string; title: string; category: string; isPublished: boolean; unit: string | null };

const CATEGORY_LABELS_EN: Record<string, string> = { PREMIUM: "Membership", PLAN: "Plans", PREP_GROUP: "Prep groups", MOCK_CAMP: "Question & mock camps", STUDY_PACKAGE: "Study packages", TRANSLATION_SUPPORT: "Academic translation", BOOK: "E-books" };

const CATEGORY_LABELS: Record<string, string> = {
  PREMIUM: "Üyelik",
  PLAN: "Planlar",
  PREP_GROUP: "Hazırlık grupları",
  MOCK_CAMP: "Soru & deneme kampları",
  STUDY_PACKAGE: "Çalışma paketleri",
  TRANSLATION_SUPPORT: "Akademik çeviri",
  BOOK: "E-kitaplar",
};

/** Admin-only: give this student a product without payment. */
export function GrantAccessPanel({ options, action }: { options: Option[]; action: (state: GrantFormState, formData: FormData) => Promise<GrantFormState> }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as GrantFormState);
  const [productId, setProductId] = useState("");
  const selected = options.find((o) => o.id === productId);
  const groups = useMemo(() => {
    const map = new Map<string, Option[]>();
    for (const o of options) map.set(o.category, [...(map.get(o.category) ?? []), o]);
    return [...map.entries()];
  }, [options]);

  return (
    <form action={formAction} className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr]">
      <div>
        <label className="label" htmlFor="grant-product">{L("Ürün / materyal", "Product / material")}</label>
        <select id="grant-product" name="productId" required value={productId} onChange={(e) => setProductId(e.target.value)} className="auth-input">
          <option value="">{L("Seçin…", "Choose…")}</option>
          {groups.map(([category, items]) => (
            <optgroup key={category} label={(locale === "en" ? CATEGORY_LABELS_EN : CATEGORY_LABELS)[category] ?? category}>
              {items.map((o) => (
                <option key={o.id} value={o.id}>{o.title}{o.isPublished ? "" : L(" (yayında değil)", " (not published)")}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="grant-quantity">{L("Süre", "Duration")}</label>
        {selected?.unit ? (
          <div className="flex items-center gap-2">
            <input id="grant-quantity" name="quantity" type="number" min={1} max={36} defaultValue={1} className="auth-input w-24" />
            <span className="text-sm font-semibold text-[color:var(--muted)]">{selected.unit}</span>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{selected ? L("Ürünün kendi erişim süresi geçerli.", "The product’s own access period applies.") : L("Ürün seçince gösterilir.", "Shown once you pick a product.")}</p>
        )}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="grant-note">{L("Not (isteğe bağlı, sadece yöneticiler görür)", "Note (optional, only admins see it)")}</label>
        <input id="grant-note" name="note" maxLength={300} placeholder={L("Örn. burs öğrencisi, telafi, deneme süresi", "E.g. scholarship student, make-up, trial period")} className="auth-input" />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending || !productId} className="primary-button disabled:opacity-50">
          <Gift size={18} aria-hidden="true" /> {pending ? L("Tanımlanıyor…", "Granting…") : L("Ücretsiz tanımla", "Grant for free")}
        </button>
        {state.status === "success" ? <p className="text-sm font-semibold text-[color:var(--success,#15803d)]" role="status">{state.message}</p> : null}
        {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]" role="alert">{state.message}</p> : null}
      </div>
    </form>
  );
}
