"use client";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Logo } from "@/components/brand/Logo";

export function CambridgeAccountNav() {
  return <header className="sticky top-0 z-50 border-b bg-[color:var(--surface)] px-4 py-3 shadow-sm">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
      <Link href="/cambridge/testler" aria-label="Netfener Cambridge"><Logo size={36} /></Link>
      <nav aria-label="Cambridge öğrenci menüsü" className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <Link className="rounded-lg px-3 py-3 hover:bg-[color:var(--background)] focus-visible:outline-2" href="/cambridge/testler">Cambridge Sınavları</Link>
        <Link className="rounded-lg px-3 py-3 hover:bg-[color:var(--background)] focus-visible:outline-2" href="/dashboard/cambridge">Çalışmalarım</Link>
        <Link className="rounded-lg px-3 py-3 hover:bg-[color:var(--background)] focus-visible:outline-2" href="/dashboard/calisma-suresi">Çalışma Sürem</Link>
        <button className="rounded-lg border px-3 py-3 focus-visible:outline-2" onClick={() => void signOut({ callbackUrl: "/sign-in" })}>Çıkış yap</button>
      </nav>
    </div>
    <p className="mx-auto mt-2 max-w-6xl text-xs text-[color:var(--muted)]">Cambridge öğrenci hesabı · Yalnızca Cambridge sınavları ve kendi çalışma kayıtların</p>
  </header>;
}
