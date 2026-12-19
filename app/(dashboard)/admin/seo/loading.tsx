"use client";

import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function Loading() {
  const locale = useLocale();
  return (
    <p role="status" className="dashboard-panel p-6">
      {t(locale, "SEO çalışma alanı yükleniyor…", "Loading the SEO workspace…")}
    </p>
  );
}
