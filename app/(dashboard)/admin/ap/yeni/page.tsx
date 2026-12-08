import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/auth/context";
import { listSubjects } from "@/server/services/ap.service";
import { createMockAction } from "@/app/actions/ap";
import { MockForm } from "@/components/ap/MockForm";
import { FlashMessage } from "@/components/ap/ApNotice";

export const metadata: Metadata = { title: "Yeni AP denemesi" };

export default async function NewApMockPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  await requireStaff();
  const [{ hata }, subjects] = await Promise.all([searchParams, listSubjects()]);
  return (
    <main className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP denemeleri</Link>
      <section className="dashboard-panel space-y-4">
        <h1 className="page-title">Yeni AP denemesi</h1>
        <p className="text-sm text-[color:var(--muted)]">Yalnızca kendi yazdığın özgün sorular. Resmî sınav sorularını, adlarını veya logolarını kullanma.</p>
        <FlashMessage error={hata} />
        <MockForm action={createMockAction} subjects={subjects} submitLabel="Oluştur" />
      </section>
    </main>
  );
}
