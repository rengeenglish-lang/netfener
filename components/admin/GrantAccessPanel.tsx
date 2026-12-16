"use client";

import { useActionState, useMemo, useState } from "react";
import { Gift } from "lucide-react";
import type { GrantFormState } from "@/app/actions/admin-grants";

type Option = { id: string; title: string; category: string; isPublished: boolean; unit: string | null };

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
        <label className="label" htmlFor="grant-product">Ürün / materyal</label>
        <select id="grant-product" name="productId" required value={productId} onChange={(e) => setProductId(e.target.value)} className="auth-input">
          <option value="">Seçin…</option>
          {groups.map(([category, items]) => (
            <optgroup key={category} label={CATEGORY_LABELS[category] ?? category}>
              {items.map((o) => (
                <option key={o.id} value={o.id}>{o.title}{o.isPublished ? "" : " (yayında değil)"}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="grant-quantity">Süre</label>
        {selected?.unit ? (
          <div className="flex items-center gap-2">
            <input id="grant-quantity" name="quantity" type="number" min={1} max={36} defaultValue={1} className="auth-input w-24" />
            <span className="text-sm font-semibold text-[color:var(--muted)]">{selected.unit}</span>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{selected ? "Ürünün kendi erişim süresi geçerli." : "Ürün seçince gösterilir."}</p>
        )}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="grant-note">Not (isteğe bağlı, sadece yöneticiler görür)</label>
        <input id="grant-note" name="note" maxLength={300} placeholder="Örn. burs öğrencisi, telafi, deneme süresi" className="auth-input" />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending || !productId} className="primary-button disabled:opacity-50">
          <Gift size={18} aria-hidden="true" /> {pending ? "Tanımlanıyor…" : "Ücretsiz tanımla"}
        </button>
        {state.status === "success" ? <p className="text-sm font-semibold text-[color:var(--success,#15803d)]" role="status">{state.message}</p> : null}
        {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]" role="alert">{state.message}</p> : null}
      </div>
    </form>
  );
}
