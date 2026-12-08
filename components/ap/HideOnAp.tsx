"use client";

import { usePathname } from "next/navigation";
import { isApPath } from "@/lib/ap";

/** Netfener-only extras (upgrade button, exam bar, help widget) stay off the AP pages. */
export function HideOnAp({ children }: { children: React.ReactNode }) {
  return isApPath(usePathname()) ? null : <>{children}</>;
}
