import Link from "next/link";
import { ArrowLeftRight, Check, LayoutDashboard, Gamepad2 } from "lucide-react";

const DASHBOARDS = [
  { href: "/cocuk", label: "Kids Dashboard", desc: "Çocuk Alanı · Cambridge", icon: Gamepad2 },
  { href: "/dashboard", label: "Main Dashboard", desc: "Ana panel · tüm sınavlar", icon: LayoutDashboard },
] as const;

/** "Switch Dashboard": move between Çocuk Alanı and the main student dashboard. Works without JavaScript. */
export function DashboardSwitcher({ current }: { current: "/cocuk" | "/dashboard" }) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full bg-[color:var(--k-soft)] px-3 py-2 text-xs font-black text-[#5b49d6] shadow-sm hover:bg-[#e6e0ff] [&::-webkit-details-marker]:hidden">
        <ArrowLeftRight size={14} aria-hidden="true" /> Switch Dashboard
      </summary>
      <div className="absolute right-0 z-30 mt-2 w-60 rounded-2xl border border-[color:var(--k-line)] bg-white p-2 shadow-xl">
        {DASHBOARDS.map(({ href, label, desc, icon: Icon }) => {
          const here = href === current;
          return (
            <Link key={href} href={href} aria-current={here ? "page" : undefined} className={`flex items-center gap-3 rounded-xl p-2.5 ${here ? "bg-[color:var(--k-soft)]" : "hover:bg-[color:var(--k-soft)]"}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#5b49d6] shadow-sm"><Icon size={18} aria-hidden="true" /></span>
              <span className="flex-1">
                <span className="block text-sm font-black text-[color:var(--k-ink)]">{label}</span>
                <span className="block text-[0.7rem] font-bold text-[color:var(--k-muted)]">{desc}</span>
              </span>
              {here ? <Check size={16} className="text-[#5b49d6]" aria-label="şu an burada" /> : null}
            </Link>
          );
        })}
      </div>
    </details>
  );
}
