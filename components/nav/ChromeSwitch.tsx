"use client";

import { usePathname } from "next/navigation";
import { isApPath } from "@/lib/ap";

/**
 * The site header/footer stay mounted between page changes, so the choice between the Turkish
 * site chrome and the English AP one is made here, on every navigation, from the current path.
 */
export function ChromeSwitch({ site, ap }: { site: React.ReactNode; ap: React.ReactNode }) {
  const pathname = usePathname();
  return <>{isApPath(pathname) ? ap : site}</>;
}
