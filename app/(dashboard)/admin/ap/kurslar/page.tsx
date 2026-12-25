import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Plus, Users } from "lucide-react";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { listSubjects } from "@/server/services/ap.service";
import { listCourses } from "@/server/services/ap-courses.service";
import { createCourseAction } from "@/app/actions/ap-courses";
import { FlashMessage } from "@/components/ap/ApNotice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP kurslarım", "My AP courses") };
}

/** A teacher's AP courses: as many as they teach, each with its own students. */
export default async function ApCoursesPage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string; ders?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const admin = user.role !== "TEACHER";
  const [courses, subjects, sp] = await Promise.all([listCourses(user), listSubjects(), searchParams]);
  const groups = [...new Set(subjects.map((s) => s.category || "Other"))];
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <header>
        <h1 className="page-title">{admin ? L("AP kursları", "AP courses") : L("AP kurslarım", "My AP courses")}</h1>
        <p className="page-copy mt-1">{L("Verdiğiniz her sınıf için bir kurs açın. Aynı dersi birden fazla sınıfa veriyorsanız (örn. AP Psychology 1A, 1B, 1C) her sınıfı ayrı açın: her birinin kendi öğrencileri olur. Öğrencileri ekleyin, çıkarın ve ilerlemelerini izleyin.", "Open a course for each class you teach. If you teach the same subject to several classes (e.g. AP Psychology 1A, 1B, 1C), create each class separately: each has its own students. Add and remove students and follow their progress.")}</p>
        {user.role === "SUPER_ADMIN" ? <p className="mt-2 text-sm"><Link href="/admin/ap/okul-listesi" className="font-bold underline">{L("Okul listesinden (CSV) sınıf oluştur →", "Make a class from a school list (CSV) →")}</Link></p> : null}
      </header>
      <FlashMessage ok={sp.ok} error={sp.hata} />

      <section className="dashboard-panel">
        <h2 id="new-course" className="flex items-center gap-2 text-lg font-black"><Plus size={18} aria-hidden="true" /> {L("Yeni kurs veya sınıf", "New course or class")}</h2>
        <form action={createCourseAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block text-sm font-bold">
            {L("AP dersi", "AP subject")}
            <select name="subjectId" required defaultValue={sp.ders ?? ""} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal">
              <option value="">{L("Seçin…", "Choose…")}</option>
              {groups.map((g) => (
                <optgroup key={g} label={g}>
                  {subjects.filter((s) => (s.category || "Other") === g).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold">
            {L("Sınıf adı", "Class name")}
            <input name="name" maxLength={80} autoFocus={Boolean(sp.ders)} placeholder={L("örn. AP Psychology 1A", "e.g. AP Psychology 1A")} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
          </label>
          <button type="submit" className="primary-button">{L("Oluştur", "Create")}</button>
        </form>
      </section>

      <section aria-labelledby="courses-title">
        <h2 id="courses-title" className="text-lg font-black">{admin ? L("Tüm kurslar", "All courses") : L("Kurslarınız", "Your courses")} ({courses.length})</h2>
        {courses.length ? (
          <div className="mt-3 space-y-5">
            {[...new Set(courses.map((c) => c.subjectId))].map((subjectId) => {
              const group = courses.filter((c) => c.subjectId === subjectId);
              return (
                <div key={subjectId}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-black uppercase tracking-wide text-[color:var(--muted)]">{group[0].subjectName} · {L(`${group.length} sınıf`, `${group.length} ${group.length === 1 ? "class" : "classes"}`)}</h3>
                    <Link href={`/admin/ap/kurslar?ders=${subjectId}#new-course`} className="text-sm font-bold underline">{L("+ Bu derse yeni sınıf ekle", "+ Add another class for this subject")}</Link>
                  </div>
                  <ul className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.map((c) => (
                      <li key={c.id}>
                        <Link href={`/admin/ap/kurslar/${c.id}`} className="dashboard-panel block h-full transition hover:border-[color:var(--accent)]">
                          <h4 className="text-lg font-black">{c.name}</h4>
                          {admin ? <p className="text-xs text-[color:var(--muted)]">{c.teacherName}</p> : null}
                          <p className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
                            <span className="inline-flex items-center gap-1"><Users size={15} aria-hidden="true" /> {L(`${c.students} öğrenci`, `${c.students} students`)}</span>
                            <span className="inline-flex items-center gap-1"><BookOpen size={15} aria-hidden="true" /> {L(`${c.publishedMocks} yayında deneme`, `${c.publishedMocks} published mocks`)}</span>
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Henüz kurs yok. Yukarıdan ilk kursunuzu açın.", "No courses yet. Create your first one above.")}</p>
        )}
      </section>
    </main>
  );
}
