import { PageHero } from "@/components/ui/PageHero";
import type { Metadata } from "next";
import { db } from "@/server/db";
import { FollowCta } from "@/components/marketing/FollowCta";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";

export const metadata: Metadata = { title: "Ücretsiz Kaynaklar", robots: { index: false } };

export default async function FreeResourcesPage() {
  // Free, but only with an account.
  if (!(await getAuthContext())) redirect(`/sign-in?next=${encodeURIComponent("/tools/free-resources")}`);
  const resources = await db.freeResource.findMany({
    include: { examType: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">Faydalı Araçlar</p>
        <h1 className="page-title">YDS ve YÖKDİL İçin Ücretsiz Kaynaklar</h1>
      </PageHero>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((resource) => (
          <div key={resource.id} className="panel">
            {resource.examType ? (
              <span className="eyebrow">{resource.examType.name}</span>
            ) : null}
            <h2 className="mt-2 text-lg font-black text-[color:var(--foreground)]">
              {resource.title}
            </h2>
            {resource.description ? (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {resource.description}
              </p>
            ) : null}
            {/^(https?:\/\/|\/(?!\/))/.test(resource.fileUrl) ? (
              <a
                href={resource.fileUrl}
                {...(resource.fileUrl.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="secondary-button mt-4 w-full justify-center"
              >
                {resource.fileUrl.startsWith("/") ? "Kaynağı aç →" : "Kaynağı aç ↗"}
              </a>
            ) : (
              <p className="mt-4 text-sm text-[color:var(--muted)]">
                İndirme bağlantısı yakında eklenecek.
              </p>
            )}
          </div>
        ))}
        {resources.length === 0 ? (
          <p className="text-slate-500">Kaynaklar yakında eklenecek.</p>
        ) : null}
      </div>
      <FollowCta className="mt-10" />
    </main>
  );
}
