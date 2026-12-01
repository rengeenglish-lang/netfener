import { Check } from "lucide-react";

/** The free membership offer, kept separate from paid plans and live lessons. */
export function RegistrationOffer({ className = "" }: { className?: string }) {
  return (
    <section aria-label="Ücretsiz üyelik kapsamı" className={`rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 ${className}`}>
      <p className="font-bold text-[color:var(--brand)]">Ücretsiz hesabınla başla</p>
      <ul className="mt-3 space-y-2 text-sm leading-6">
        <li className="flex items-start gap-2"><Check size={16} className="mt-1 shrink-0 text-[color:var(--brand)]" aria-hidden="true" />Her sınavın ilk konu anlatımı ücretsiz</li>
        <li className="flex items-start gap-2"><Check size={16} className="mt-1 shrink-0 text-[color:var(--brand)]" aria-hidden="true" />Ücretsiz seviye tespiti</li>
      </ul>
      <p className="mt-3 text-sm leading-6">Kredi kartı gerekmez.</p>
      <p className="mt-1 text-sm leading-6 text-[color:var(--muted)]">Tam erişim planları ve canlı grup dersleri ayrıca ücretlidir.</p>
    </section>
  );
}
