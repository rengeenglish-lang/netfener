import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { runnerState } from "@/server/services/ap.service";
import { ExamRunner } from "@/components/ap/ExamRunner";
import { AP_HOME } from "@/lib/ap";

export const metadata: Metadata = { title: "AP Denemesi", robots: { index: false } };

/** The exam screen. Only the student who started the attempt can open it; a refresh resumes. */
export default async function ApExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/ap/sinav/${id}`)}`);
  const state = await runnerState(user, id).catch(() => null);
  if (!state) notFound();
  if (state.status !== "IN_PROGRESS") redirect(`${AP_HOME}/sonuc/${id}`);
  return <ExamRunner initial={state} />;
}
