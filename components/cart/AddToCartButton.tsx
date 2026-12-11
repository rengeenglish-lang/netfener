"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCartAction } from "@/app/actions/cart";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function AddToCartButton({ productId }: { productId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => {
        await addToCartAction(productId);
        router.push("/cart");
      })}
      className="primary-button w-full sm:w-auto"
    >
      {pending ? L("Ekleniyor…", "Adding…") : L("Hızlı Ekle", "Quick add")}
    </button>
  );
}
