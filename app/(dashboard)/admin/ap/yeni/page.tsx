import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/auth/context";
import { listSubjects } from "@/server/services/ap.service";
import { createMockAction } from "@/app/actions/ap";
import { MockForm } from "@/components/ap/MockForm";
import { FlashMessage } from "@/components/ap/ApNotice";

export const metadata: Metadata = { title: "New AP mock" };

export default async function NewApMockPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  await requireStaff();
  const [{ hata }, subjects] = await Promise.all([searchParams, listSubjects()]);
  return (
    <main lang="en" className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP mocks</Link>
      <section className="dashboard-panel space-y-4">
        <h1 className="page-title">New AP mock</h1>
        <p className="text-sm text-[color:var(--muted)]">Original questions you wrote yourself only. Do not use official exam questions, names or logos.</p>
        <FlashMessage error={hata} />
        <MockForm action={createMockAction} subjects={subjects} submitLabel="Create" />
      </section>
    </main>
  );
}
