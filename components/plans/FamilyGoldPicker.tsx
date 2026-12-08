"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatTRY } from "@/lib/pricing";
import { FAMILY_MAX_PEOPLE, FAMILY_MIN_PEOPLE } from "@/lib/plans";

/** Family / Friends: pick how many people the plan covers (you included); the price follows. */
export function FamilyGoldPicker({ pricePerPerson, listPerPerson, buy, label }: { pricePerPerson: number; listPerPerson: number; buy: (formData: FormData) => void; label: string }) {
  const [people, setPeople] = useState(FAMILY_MIN_PEOPLE);
  const set = (n: number) => setPeople(Math.min(FAMILY_MAX_PEOPLE, Math.max(FAMILY_MIN_PEOPLE, n)));
  return (
    <form action={buy} className="space-y-3">
      <input type="hidden" name="people" value={people} />
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">Kişi sayısı (sen dahil, en az {FAMILY_MIN_PEOPLE})</p>
        <div className="mt-1 flex items-center gap-2">
          <button type="button" onClick={() => set(people - 1)} disabled={people <= FAMILY_MIN_PEOPLE} aria-label="Bir kişi azalt" className="flex size-10 items-center justify-center rounded-full border border-[color:var(--border)] bg-white disabled:opacity-40"><Minus size={16} aria-hidden="true" /></button>
          <output aria-live="polite" className="w-12 text-center text-2xl font-black">{people}</output>
          <button type="button" onClick={() => set(people + 1)} disabled={people >= FAMILY_MAX_PEOPLE} aria-label="Bir kişi ekle" className="flex size-10 items-center justify-center rounded-full border border-[color:var(--border)] bg-white disabled:opacity-40"><Plus size={16} aria-hidden="true" /></button>
        </div>
      </div>
      <div>
        {listPerPerson > pricePerPerson ? <p className="text-sm font-bold text-slate-400 line-through">{formatTRY(listPerPerson * people)}</p> : null}
        <p className="text-3xl font-black text-[color:var(--brand)]">{formatTRY(pricePerPerson * people)}<span className="text-base font-bold text-[color:var(--muted)]"> / ay</span></p>
        <p className="text-xs text-[color:var(--muted)]">{people} kişi × {formatTRY(pricePerPerson)} · KDV dahil · aylık erişim</p>
      </div>
      <button type="submit" className="primary-button w-full justify-center">{label}</button>
    </form>
  );
}
