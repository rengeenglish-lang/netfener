import type { Metadata } from "next";
import { ApPreview } from "@/components/ap/ApPreview";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP test önizlemesi", "AP Test Preview"), robots: { index: false } };
}

export default function ApPreviewPage() {
  return <ApPreview />;
}
