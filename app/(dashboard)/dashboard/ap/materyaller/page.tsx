import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { materialsFor } from "@/server/services/ap.service";
import { CHOOSE_PLAN_HREF } from "@/server/services/plan-choice.service";
import { AP_HOME } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP materyalleri", "AP Materials") };
}

export default async function ApMaterialsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { items, reason } = await materialsFor(user);
  return (
    <main lang={locale} className="space-y-6">
      <Link href={AP_HOME} className="text-sm font-bold underline">{L("← AP denemelerim", "← My AP mocks")}</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">{L("AP materyalleri", "AP materials")}</h1>
        {reason === "ap-only" ? (
          <p className="page-copy mt-2">{L("AP materyalleri Netfener planlarıyla gelir.", "AP materials come with Netfener plans.")} <Link href={CHOOSE_PLAN_HREF} className="font-bold underline">{L("Bir plan seçin", "Choose a plan")}</Link>{L("; ücretsiz materyaller ücretsiz planda açılır.", "; free materials open on the free plan.")}</p>
        ) : reason === "upgrade" ? (
          <p className="page-copy mt-2">{L("Kilitli materyaller ücretli bir planla açılır.", "Locked materials open with a paid plan.")} <Link href="/planlar" className="font-bold underline">{L("Planınızı yükseltin", "Upgrade your plan")}</Link>.</p>
        ) : null}
      </section>
      {items.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((m) => (
            <li key={m.id} className="dashboard-panel">
              <p className="text-xs font-bold text-[color:var(--muted)]">{m.subjectName}{m.isFree ? L(" · Ücretsiz", " · Free") : ""}</p>
              <h2 className="mt-1 font-black">{m.title}</h2>
              {m.description ? <p className="mt-1 text-sm text-[color:var(--muted)]">{m.description}</p> : null}
              {m.open ? (
                <a href={`/ap/materyal/${m.id}`} className="primary-button mt-3 inline-flex text-xs">{L("Aç", "Open")}</a>
              ) : (
                <Link href="/planlar" className="ghost-button mt-3 inline-flex items-center gap-1.5 text-xs"><Lock size={14} aria-hidden="true" /> {L("Açmak için yükseltin", "Upgrade to open")}</Link>
              )}
            </li>
          ))}
        </ul>
      ) : reason !== "ap-only" ? (
        <p className="text-sm text-[color:var(--muted)]">{L("Dersleriniz için henüz materyal yok.", "There are no materials for your subjects yet.")}</p>
      ) : null}
    </main>
  );
}
