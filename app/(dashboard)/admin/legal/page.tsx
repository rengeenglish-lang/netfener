import { isOwner } from "@/lib/roles";
import Link from "next/link";
import { forbidden, notFound, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getLegalEditor } from "@/server/services/legal-content.service";
import { LegalContentEditor } from "@/components/admin/LegalContentEditor";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export async function generateMetadata() {
  const locale = await getLocale();
  return { title: t(locale, "Hukuki Belgeler", "Legal Documents"), robots: { index: false, follow: false } };
}
export default async function AdminLegalPage({ searchParams }: { searchParams: Promise<{ document?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const actor = await getAuthContext();
  if (!actor) redirect("/sign-in");
  if (!isOwner(actor.role)) forbidden();
  const { bundle, documents, history } = await getLegalEditor(actor.id);
  const target = (await searchParams).document ?? "mesafeli-satis-sozlesmesi";
  if (target !== "checkout" && !Object.hasOwn(documents, target)) notFound();
  const document = target === "checkout" ? undefined : bundle.documents[target]?.draft ?? documents[target];
  return <div className="space-y-6"><header><p className="eyebrow">{L("Yönetim", "Admin")}</p><h1 className="page-title">{L("Hukuki Belgeler ve Ödeme Onayları", "Legal documents and checkout consents")}</h1><p className="page-copy">{L("Belgeleri düzenleyin, taslağı önizleyin ve hazır olduğunda yayımlayın.", "Edit the documents, preview the draft and publish when it’s ready. The documents themselves stay in Turkish, the binding language.")}</p></header>
    <nav aria-label={L("Düzenlenecek belge", "Document to edit")} className="flex flex-wrap gap-2">{[...Object.entries(documents).map(([key, doc]) => ({ key, title: doc.title })), { key: "checkout", title: L("Ödeme Onay Metinleri", "Checkout consent texts") }].map((item) => <Link key={item.key} href={`/admin/legal?document=${item.key}`} aria-current={target === item.key ? "page" : undefined} className={`${target === item.key ? "primary-button" : "ghost-button"} text-sm`}>{item.title}</Link>)}</nav>
    {target !== "checkout" ? <div className="flex flex-wrap gap-4 text-sm"><span>{L("Sitedeki durum", "Status on the site")}: <strong>{documents[target].draft !== false ? L("Taslak", "Draft") : L("Yayımlanmış", "Published")}</strong></span><Link href={`/legal/${target}`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{L("Sitedeki belgeyi aç (yeni sekme)", "Open the document on the site (new tab)")}</Link></div> : null}
    <LegalContentEditor key={target} target={target} revision={bundle.revision} document={document} wording={bundle.wording.draft} />
    <section className="dashboard-panel p-5"><h2 className="text-lg font-bold">{L("Son Değişiklikler", "Recent changes")}</h2>{history.length ? <ul className="mt-4 space-y-3">{history.map((entry) => <li key={entry.revision} className="rounded-lg border border-[color:var(--border)] p-3 text-sm"><strong>{entry.target === "checkout" ? L("Ödeme Onay Metinleri", "Checkout consent texts") : documents[entry.target]?.title}</strong><p>{entry.action === "PUBLISH" ? L("Yayımlandı", "Published") : L("Taslak kaydedildi", "Draft saved")} · {entry.actorName} · {new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(new Date(entry.at))} · {L("Sürüm", "Version")} {entry.revision}</p></li>)}</ul> : <p className="mt-3 text-sm text-[color:var(--muted)]">{L("Henüz yönetim panelinden yapılan değişiklik yok.", "No changes made from the admin panel yet.")}</p>}</section>
  </div>;
}
