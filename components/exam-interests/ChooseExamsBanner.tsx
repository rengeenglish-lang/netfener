"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hourglass } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Dashboard nudge for learners who haven't picked their exams yet (hidden on the picker itself). */
export function ChooseExamsBanner() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (usePathname() === "/dashboard/sinavlarim") return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[color:var(--brand)]/30 bg-[color:var(--brand)]/5 p-4 text-sm">
      <Hourglass size={18} aria-hidden="true" className="text-[color:var(--brand)]" />
      <p className="flex-1">
        <strong>{L("Hangi sınava hazırlanıyorsun?", "Which exam are you preparing for?")}</strong> {L("Sınavını seç; sınav geri sayımın görünsün ve içerikler sınavına göre listelensin.", "Choose your exam to see a countdown and content listed for it.")}
      </p>
      <Link href="/dashboard/sinavlarim" className="primary-button text-sm">{L("Sınavlarımı seç", "Choose my exams")}</Link>
    </div>
  );
}
