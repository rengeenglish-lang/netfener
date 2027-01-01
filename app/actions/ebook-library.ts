"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { forgetEbook, rememberBundle, rememberEbook } from "@/server/services/ebook-library.service";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";
import { findNetfenerBundle } from "@/lib/netfener-bundles";

export type BookShelfResult = { status: "ok" } | { status: "signIn" } | { status: "error" };

/** "Kitaplarıma ekle" on a book: it then shows in the menu under Kitaplarım. */
export async function setBookAddedAction(slug: string, added: boolean): Promise<BookShelfResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn" };
  if (!findNetfenerEbook(slug)) return { status: "error" };
  if (added) await rememberEbook(user.id, slug);
  else await forgetEbook(user.id, slug);
  revalidatePath("/", "layout");
  return { status: "ok" };
}

/** "Seti ekle": every book in the set goes on the shelf. */
export async function addBundleToShelfAction(bundleSlug: string): Promise<BookShelfResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn" };
  if (!findNetfenerBundle(bundleSlug)) return { status: "error" };
  await rememberBundle(user.id, bundleSlug);
  revalidatePath("/", "layout");
  return { status: "ok" };
}
