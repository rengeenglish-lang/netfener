"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { claimEbookWithPlan } from "@/server/services/ebooks.service";

/** Premium planı: read this e-book online for free (two a month), then open it. */
export async function claimEbookWithPlanAction(slug: string) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/dashboard/books?book=${slug}`)}`);
  const result = await claimEbookWithPlan(user, slug);
  if (!result.ok) redirect(`/dashboard/books?book=${encodeURIComponent(slug)}&hata=${encodeURIComponent(result.message)}`);
  revalidatePath("/dashboard/books");
  redirect(`/kaynaklar/e-kitaplar/oku/${slug}`);
}
