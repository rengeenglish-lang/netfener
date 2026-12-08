import type { Metadata } from "next";
import { ApPreview } from "@/components/ap/ApPreview";

export const metadata: Metadata = { title: "AP Test Preview", robots: { index: false } };

export default function ApPreviewPage() {
  return <ApPreview />;
}
