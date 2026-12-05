"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavigationLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return <Link href={href} aria-current={active ? "page" : undefined} className={"whitespace-nowrap rounded-lg px-2 py-3 text-sm font-semibold transition focus-ring " + (active ? "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]" : "text-[color:var(--muted)] hover:text-[color:var(--brand)]")}>{children}</Link>;
}
