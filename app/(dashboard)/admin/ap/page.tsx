import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { listManagedMocks } from "@/server/services/ap.service";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { MOCK_STATUS_LABEL as STATUS_LABEL } from "@/lib/ap";

export const metadata: Metadata = { title: "AP Denemelerim" };

export default async function AdminApMocksPage() {
  const user = await requireStaff();
  const mocks = await listManagedMocks(user);
  const admin = user.role !== "TEACHER";
  const review = mocks.filter((m) => m.status === "REVIEW");
  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="page-title">AP denemeleri</h1>
            <p className="page-copy mt-1">{admin ? "Tüm öğretmenlerin denemeleri. Onay bekleyenleri inceleyip yayınla." : "Yazdığın denemeler. Hazır olunca onaya gönder; yönetici onaylayınca öğrencilere açılır."}</p>
            <ApPracticeNotice className="mt-2" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/ap/degerlendirme" className="ghost-button">Değerlendirme sırası</Link>
            <Link href="/admin/ap/yeni" className="primary-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> Yeni deneme</Link>
          </div>
        </div>
      </section>
      {admin && review.length ? <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{review.length} deneme onay bekliyor.</p> : null}
      <section className="dashboard-panel overflow-x-auto">
        {mocks.length ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Deneme</th><th>Ders</th>{admin ? <th>Öğretmen</th> : null}<th>Durum</th><th>Soru</th><th>Deneme sayısı</th></tr></thead>
            <tbody>
              {mocks.map((m) => (
                <tr key={m.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5"><Link href={`/admin/ap/${m.id}`} className="font-bold underline">{m.title}</Link></td>
                  <td>{m.subject.name}</td>
                  {admin ? <td>{m.ownerTeacher.name}</td> : null}
                  <td>{STATUS_LABEL[m.status]}</td>
                  <td>{m._count.questions}</td>
                  <td>{m._count.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">Henüz deneme yok. <Link href="/admin/ap/yeni" className="font-bold underline">İlk denemeni oluştur</Link>.</p>
        )}
      </section>
    </main>
  );
}
