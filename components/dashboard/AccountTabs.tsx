import Link from "next/link";
import { getLocale } from "@/lib/i18n-server";

const TABS = [
  { href: "/dashboard/profile", label: "Hesabım", labelEn: "My account" },
  { href: "/dashboard/addresses", label: "Adreslerim", labelEn: "My addresses" },
  { href: "/dashboard/orders", label: "Siparişlerim", labelEn: "My orders" },
  { href: "/dashboard/discounts", label: "İndirimlerim", labelEn: "My discounts" },
  { href: "/dashboard/reviews", label: "Yorumlarım", labelEn: "My reviews" },
  { href: "/dashboard/notifications", label: "Bildirim Ayarlarım", labelEn: "Notification settings" },
] as const;

export async function AccountTabs({
  active,
}: {
  active: (typeof TABS)[number]["label"];
}) {
  const locale = await getLocale();
  return (
    <nav className="flex flex-wrap gap-1 rounded-2xl border border-[color:var(--border)] bg-white p-1.5 shadow-sm">
      {TABS.map((tab) => {
        const isActive = tab.label === active;
        return (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              isActive
                ? "bg-[color:var(--accent)] text-white"
                : "text-[color:var(--muted)] hover:bg-[color:var(--canvas)] hover:text-[color:var(--foreground)]"
            }`}
          >
            {locale === "en" ? tab.labelEn : tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
