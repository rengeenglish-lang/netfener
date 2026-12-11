import type { Metadata } from "next";
import { BookEmailConfirmation } from "@/components/auth/BookEmailConfirmation";
import { t as tr } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tr(await getLocale(), "Kitaplarını aç", "Open your books"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function BookConfirmationPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const locale = await getLocale();
  return <div><h1 className="page-title mb-6 text-center">{tr(locale, "Kitapların seni bekliyor.", "Your books are waiting for you.")}</h1><BookEmailConfirmation token={t ?? ""} /></div>;
}
