import { isOwner } from "@/lib/roles";
import Link from "next/link";
import { forbidden } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getSeoStudio } from "@/server/services/seo/studio.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export default async function LinksPage({searchParams}:{searchParams:Promise<{page?:string}>}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
 const actor=await getAuthContext(); if(!isOwner(actor?.role)) forbidden();
 const query=await searchParams; const data=await getSeoStudio(actor.id,query.page);
 return <section className="max-w-4xl space-y-4"><h2 className="text-2xl font-bold">{L("İç bağlantı onayları", "Internal link approvals")}</h2>
 <p>{L("Makalenizi açın, önerileri inceleyin ve bağlantı planını kaydedin. Hedefler onay sırasında ve editör incelemesinde kaynak kayıtlardan doğrulanır. Yayın otomasyonu kapalıdır.", "Open your article, review the suggestions and save the link plan. Targets are checked against the source records at approval and at editor review. Publishing automation is off.")}</p>
 {data.items.length?<ul className="space-y-3">{data.items.map(i=><li className="dashboard-panel p-4" key={i.id}><Link className="underline focus-ring" href={`/admin/seo/studio/${i.id}`}>{i.post.title}</Link></li>)}</ul>:<p>{L("Henüz makale yok.", "No articles yet.")} <Link href="/admin/seo/keywords" className="underline">{L("Bir anahtar kelimeden brief oluşturun.", "Create a brief from a keyword.")}</Link></p>}
 <nav className="flex gap-4" aria-label={L("Bağlantı planı sayfaları", "Link plan pages")}>{data.page>1?<Link href={`?page=${data.page-1}`}>{L("Önceki", "Previous")}</Link>:null}{data.page*20<data.count?<Link href={`?page=${data.page+1}`}>{L("Sonraki", "Next")}</Link>:null}</nav></section>;
}
