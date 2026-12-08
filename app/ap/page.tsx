import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ApPracticeNotice, FlashMessage } from "@/components/ap/ApNotice";
import { addApExamAction } from "@/app/actions/ap";
import { AP_HOME } from "@/lib/ap";
import { getAuthContext } from "@/server/auth/context";
import { listSubjects, myApSubjectIds } from "@/server/services/ap.service";

export const metadata: Metadata = {
  title: "AP Denemeleri",
  description: "AP derslerin için Netfener'in hazırladığı süreli deneme sınavları: dersini ekle, denemeni çöz, öğretmeninden değerlendirme al.",
  alternates: { canonical: "/ap" },
};

export default async function ApCatalogPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const { hata } = await searchParams;
  const user = await getAuthContext();
  const [subjects, mine] = await Promise.all([listSubjects(), user ? myApSubjectIds(user.id) : Promise.resolve([] as string[])]);
  const student = !user || user.role === "STUDENT";
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">AP</p>
        <h1 className="page-title">AP denemeleri</h1>
        <p className="page-copy">
          Dersini <strong>Ekle</strong>; AP panelin açılır. Süreli denemeleri çöz, çoktan seçmeli soruların ve yazılı cevapların öğretmenin tarafından
          değerlendirilsin. AP denemeleri için bir Netfener planı seçmen gerekmez.
        </p>
        <ApPracticeNotice className="mt-3" />
      </PageHero>
      <div className="mt-6"><FlashMessage error={hata} /></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {subjects.map((s) => {
          const added = mine.includes(s.id);
          return (
            <article key={s.id} className="flex flex-col rounded-3xl border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-6">
              <h2 className="text-lg font-black text-[color:var(--foreground)]">{s.name}</h2>
              <p className="mt-1 flex-1 text-sm text-[color:var(--muted)]">{s.isMath ? "Hesap makinesi destekli denemeler" : "Süreli bölümler, yazılı cevaplar"}</p>
              <div className="mt-5">
                {added ? (
                  <Link href={AP_HOME} className="primary-button inline-flex items-center gap-1.5">Eklendi · Aç <ArrowRight size={16} aria-hidden="true" /></Link>
                ) : student ? (
                  <form action={addApExamAction.bind(null, s.id)}>
                    <button type="submit" className="primary-button inline-flex items-center gap-1.5" aria-label={`${s.name} ekle`}><Plus size={16} aria-hidden="true" /> Ekle</button>
                  </form>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
