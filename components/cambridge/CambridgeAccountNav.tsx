"use client";
import { InterfaceSwitcher } from "@/components/theme/InterfaceSwitcher";
import { usePathname } from "next/navigation";
import { BookOpen, ChartNoAxesCombined, Clock } from "lucide-react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Logo } from "@/components/brand/Logo";

export function CambridgeAccountNav() {
  const path = usePathname();
  return <><header className="site-navigation cambridge-navigation sticky top-0 z-50 border-b bg-[color:var(--surface)] px-4 py-3 shadow-sm">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
      <Link href="/cambridge/testler" aria-label="Netfener Cambridge"><Logo size={36} /></Link>
      <InterfaceSwitcher />
      <nav aria-label="Cambridge öğrenci menüsü" className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <Link className="rounded-lg px-3 py-3 hover:bg-[color:var(--background)] focus-visible:outline-2" href="/cambridge/testler">Cambridge Sınavları</Link>
        <Link className="rounded-lg px-3 py-3 hover:bg-[color:var(--background)] focus-visible:outline-2" href="/dashboard/cambridge">Çalışmalarım</Link>
        <Link className="rounded-lg px-3 py-3 hover:bg-[color:var(--background)] focus-visible:outline-2" href="/dashboard/calisma-suresi">Çalışma Sürem</Link>
        <button className="rounded-lg border px-3 py-3 focus-visible:outline-2" onClick={() => void signOut({ callbackUrl: "/sign-in" })}>Çıkış yap</button>
      </nav>
    </div>

    <p className="mx-auto mt-2 max-w-6xl text-xs text-[color:var(--muted)]">Cambridge öğrenci hesabı · Yalnızca Cambridge sınavları ve kendi çalışma kayıtların</p>
  </header>
    <nav aria-label="Cambridge hızlı erişim" className="ios-cambridge-dock">
      {[{href:"/cambridge/testler",label:"Sınavlar",icon:BookOpen},{href:"/dashboard/cambridge",label:"Çalışmalarım",icon:ChartNoAxesCombined},{href:"/dashboard/calisma-suresi",label:"Sürem",icon:Clock}].map(item => <Link key={item.href} href={item.href} aria-current={path === item.href || path.startsWith(item.href + "/") ? "page" : undefined}><item.icon size={21} aria-hidden="true"/><span>{item.label}</span></Link>)}
    </nav>
  </>;
}
