import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { materialsFor } from "@/server/services/ap.service";
import { CHOOSE_PLAN_HREF } from "@/server/services/plan-choice.service";
import { AP_HOME } from "@/lib/ap";

export const metadata: Metadata = { title: "AP Materyalleri" };

export default async function ApMaterialsPage() {
  const user = await getAuthContext();
  if (!user) return null;
  const { items, reason } = await materialsFor(user);
  return (
    <main className="space-y-6">
      <Link href={AP_HOME} className="text-sm font-bold underline">← AP denemelerim</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">AP materyalleri</h1>
        {reason === "ap-only" ? (
          <p className="page-copy mt-2">AP materyalleri Netfener planlarıyla açılır. <Link href={CHOOSE_PLAN_HREF} className="font-bold underline">Bir plan seç</Link>; Ücretsiz planda ücretsiz materyaller açılır.</p>
        ) : reason === "upgrade" ? (
          <p className="page-copy mt-2">Kilitli materyaller ücretli planlarla açılır. <Link href="/planlar" className="font-bold underline">Planını yükselt</Link>.</p>
        ) : null}
      </section>
      {items.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((m) => (
            <li key={m.id} className="dashboard-panel">
              <p className="text-xs font-bold text-[color:var(--muted)]">{m.subjectName}{m.isFree ? " · Ücretsiz" : ""}</p>
              <h2 className="mt-1 font-black">{m.title}</h2>
              {m.description ? <p className="mt-1 text-sm text-[color:var(--muted)]">{m.description}</p> : null}
              {m.open ? (
                <a href={`/ap/materyal/${m.id}`} className="primary-button mt-3 inline-flex text-xs">Aç</a>
              ) : (
                <Link href="/planlar" className="ghost-button mt-3 inline-flex items-center gap-1.5 text-xs"><Lock size={14} aria-hidden="true" /> Planını yükselt</Link>
              )}
            </li>
          ))}
        </ul>
      ) : reason !== "ap-only" ? (
        <p className="text-sm text-[color:var(--muted)]">Eklediğin dersler için henüz materyal yok.</p>
      ) : null}
    </main>
  );
}
