import type { Metadata } from "next";
import Link from "next/link";
import { requireApAdmin } from "@/server/auth/context";
import { listSubjects } from "@/server/services/ap.service";
import { sendApNoticeAction } from "@/app/actions/ap-admin";
import { FlashMessage } from "@/components/ap/ApNotice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP duyuruları", "AP notices") };
}

/** AP admins send an in-app notice to AP students, AP teachers, or one AP user. */
export default async function ApNoticePage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireApAdmin();
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [{ ok, hata }, subjects] = await Promise.all([searchParams, listSubjects()]);
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">{L("Duyuru gönder", "Send a notice")}</h1>
        <p className="page-copy mt-1">{L("Duyuru, alıcıların Bildirimler sayfasında (ve açtılarsa telefonlarında) görünür. Yalnızca AP’deki kişilere gönderilebilir.", "The notice appears on the recipients’ Notifications page (and on their phone if they turned that on). Only people in AP can receive it.")}</p>
      </section>
      <FlashMessage ok={ok} error={hata} />
      <form action={sendApNoticeAction} className="dashboard-panel grid gap-3 text-sm sm:grid-cols-2">
        <label className="font-bold">{L("Alıcılar", "Recipients")}
          <select name="audience" defaultValue="students" className="auth-input mt-1 font-normal">
            <option value="students">{L("AP öğrencileri", "AP students")}</option>
            <option value="teachers">{L("AP öğretmenleri", "AP teachers")}</option>
            <option value="everyone">{L("AP öğrencileri ve öğretmenleri", "AP students and teachers")}</option>
            <option value="one">{L("Tek kişi (e-postayla)", "One person (by email)")}</option>
          </select>
        </label>
        <label className="font-bold">{L("Ders (isteğe bağlı)", "Subject (optional)")}
          <select name="subjectId" defaultValue="" className="auth-input mt-1 font-normal">
            <option value="">{L("Tüm AP dersleri", "All AP subjects")}</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="font-bold sm:col-span-2">{L("E-posta (yalnızca tek kişi için)", "Email (one person only)")}<input type="email" name="email" className="auth-input mt-1 font-normal" /></label>
        <label className="font-bold sm:col-span-2">{L("Başlık", "Title")}<input name="title" required minLength={3} maxLength={120} className="auth-input mt-1 font-normal" /></label>
        <label className="font-bold sm:col-span-2">{L("Mesaj", "Message")}<textarea name="body" rows={4} maxLength={1000} className="auth-input mt-1 font-normal" /></label>
        <label className="font-bold sm:col-span-2">{L("Bağlantı (isteğe bağlı, örn. /dashboard/ap)", "Link (optional, e.g. /dashboard/ap)")}<input name="href" pattern="/.*" maxLength={300} className="auth-input mt-1 font-normal" /></label>
        <button type="submit" className="primary-button w-fit">{L("Gönder", "Send")}</button>
      </form>
    </main>
  );
}
