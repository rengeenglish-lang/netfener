import type { Metadata } from "next";
import { requireOwner } from "@/server/auth/context";
import { listSubjects } from "@/server/services/ap.service";
import { SchoolListImport } from "@/components/ap/SchoolListImport";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Okul listesinden sınıf", "Class from a school list") };
}

/** Owner tool: one AP class group of a school export becomes accounts in the owner's course. */
export default async function SchoolListPage() {
  await requireOwner();
  const [subjects, locale] = await Promise.all([listSubjects(), getLocale()]);
  const L = (tr: string, en: string) => t(locale, tr, en);
  const csp = subjects.find((s) => /computer science principles/i.test(s.name));
  return (
    <div>
      <p className="eyebrow">AP</p>
      <h1 className="page-title">{L("Okul listesinden sınıf oluştur", "Make a class from a school list")}</h1>
      <p className="page-copy">{L("Okulun öğrenci listesini (CSV) yükleyin. Yalnızca öğrenci adları, sınıf grupları ve veli e-postaları okunur; kimlik numarası, adres ve telefon gibi diğer sütunlar okunmaz ve dosya saklanmaz. Seçtiğiniz gruptaki her öğrenciye bir giriş kodu ve ilk şifre verilir; öğrenci ilk girişte kendi şifresini ve e-posta adresini belirlemek zorundadır. Öğrenciler sizin bu dersteki kursunuza eklenir, yani öğretmenleri siz olursunuz.", "Upload the school's student list (CSV). Only student names, class groups and parents' emails are read; other columns such as ID numbers, addresses and phones are ignored and the file is not stored. Each student in the chosen group gets a login ID and a first password, and must set their own password and email at first sign-in. They join your course for the subject, so you are their teacher.")}</p>
      <div className="mt-8"><SchoolListImport subjects={subjects.map((s) => ({ id: s.id, name: s.name }))} defaultSubjectId={csp?.id ?? subjects[0]?.id ?? ""} /></div>
    </div>
  );
}
