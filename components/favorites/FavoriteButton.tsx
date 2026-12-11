"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleFavoriteAction } from "@/app/actions/favorites";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * Favorilerim heart. `icon` sits on a product card; `full` is the labelled button on detail pages.
 * Logged-out visitors are sent to sign in and brought back here.
 */
export function FavoriteButton({ productId, initial, variant = "icon", title }: { productId: string; initial: boolean; variant?: "icon" | "full"; title: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const [isFavorite, setFavorite] = useOptimistic(initial);
  const [pending, startTransition] = useTransition();
  const label = isFavorite ? L(`${title} favorilerden çıkar`, `Remove ${title} from favourites`) : L(`${title} favorilere ekle`, `Add ${title} to favourites`);

  const toggle = () =>
    startTransition(async () => {
      setFavorite(!isFavorite);
      await toggleFavoriteAction(productId, pathname);
    });

  if (variant === "full") {
    return (
      <button type="button" onClick={toggle} disabled={pending} aria-pressed={isFavorite} aria-label={label} className="ghost-button gap-2 border border-[color:var(--border)]">
        <Heart size={18} aria-hidden="true" className={isFavorite ? "fill-rose-500 text-rose-500" : ""} />
        {isFavorite ? "Favorilerde" : "Favorilere ekle"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={isFavorite}
      aria-label={label}
      title={isFavorite ? L("Favorilerden çıkar", "Remove from favourites") : L("Favorilere ekle", "Add to favourites")}
      className="grid size-10 place-items-center rounded-full bg-white/95 shadow-md transition hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--brand-soft)]"
    >
      <Heart size={19} aria-hidden="true" className={isFavorite ? "fill-rose-500 text-rose-500" : "text-slate-500"} />
    </button>
  );
}
