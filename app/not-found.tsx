import Link from "next/link";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-[1320px] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="eyebrow">404</p>
      <h1 className="page-title">{t(locale, "Aradığın sayfa bulunamadı", "We couldn’t find that page")}</h1>
      <Link href="/" className="primary-button">{t(locale, "Ana Sayfaya Dön", "Back to the homepage")}</Link>
    </main>
  );
}
