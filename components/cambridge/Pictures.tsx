import { Illustration } from "./Illustration";
import type { Pic, Scene } from "@/content/cambridge-tests/types";

export const SCENE_BG: Record<Scene["bg"], string> = {
  park: "linear-gradient(#edf7ff 0%, #edf7ff 45%, #eff6e7 45%, #e8f1df 100%)",
  garden: "linear-gradient(#edf8ff 0%, #edf8ff 40%, #edf6e7 40%, #e4efdc 100%)",
  farm: "linear-gradient(#f0f8ff 0%, #f0f8ff 42%, #f7f1df 42%, #f1e8d0 100%)",
  beach: "linear-gradient(#eff8ff 0%, #eff8ff 40%, #daedf7 40%, #daedf7 62%, #faf2df 62%, #f5eacf 100%)",
  room: "linear-gradient(#fcf8f1 0%, #fcf8f1 68%, #f0e7d8 68%, #e9ddc9 100%)",
  kitchen: "linear-gradient(#fdfaf5 0%, #fdfaf5 60%, #f3f0e9 60%, #ece6da 100%)",
  classroom: "linear-gradient(#f2f8ff 0%, #f2f8ff 66%, #eee5d6 66%, #e5d9c5 100%)",
  street: "linear-gradient(#f0f7ff 0%, #f0f7ff 50%, #e6e9ed 50%, #dce1e7 100%)",
};

const CARD_COLOURS = ["#fff4d6", "#e3f6ee", "#e5efff", "#fde7f0", "#efe7ff", "#ffe9dc"];

/** Painted textbook illustrations on a soft coloured card. */
export function PicCard({ pic, i = 0, size = "lg" }: { pic: Pic; i?: number; size?: "md" | "lg" }) {
  const glyphs = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(pic.e)].length;
  if (glyphs > 1) {
    // Keep every picture in compound story panels, including repeated objects.
    return (
      <div className="flex w-48 shrink-0 flex-col items-center justify-center gap-1 rounded-3xl border-2 border-white px-3 py-4 shadow-sm" style={{ background: CARD_COLOURS[i % CARD_COLOURS.length] }} aria-hidden="true">
        <span style={{ fontSize: `${Math.min(32, 152 / glyphs)}px` }}><Illustration value={pic.e} /></span>
        {pic.label ? <span className="rounded-full bg-white/80 px-2 text-xs font-black text-slate-700">{pic.label}</span> : null}
      </div>
    );
  }
  return (
    <div
      className={`flex shrink-0 flex-col items-center justify-center rounded-3xl border-2 border-white shadow-sm ${size === "lg" ? "h-28 w-28" : "h-20 w-20"}`}
      style={{ background: CARD_COLOURS[i % CARD_COLOURS.length] }}
      aria-hidden="true"
    >
      <Illustration value={pic.e} className={size === "lg" ? "text-[5.5rem]" : "text-[3.75rem]"} />
      {pic.label ? <span className="mt-1 rounded-full bg-white/80 px-2 text-xs font-black text-slate-700">{pic.label}</span> : null}
    </div>
  );
}

/** Colour names used in the colouring task, as CSS colours. */
export const COLOUR_CSS: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  green: "#22c55e",
  yellow: "#facc15",
  orange: "#f97316",
  purple: "#a855f7",
  pink: "#ec4899",
  brown: "#92400e",
  grey: "#6b7280",
  black: "#111827",
};

/**
 * A scene assembled from painted illustrations at the original question coordinates.
 * Tagged items (listening tasks) get a letter badge; `marks` rings an item in the colour the learner chose.
 */
export function SceneView({ scene, label, marks }: { scene: Scene; label: string; marks?: Record<string, string> }) {
  return (
    <div role="img" aria-label={label} className="relative mx-auto aspect-[16/9] w-full max-w-2xl overflow-hidden rounded-3xl border-4 border-white shadow-md" style={{ background: SCENE_BG[scene.bg] }}>
      {scene.items.map((it, k) => {
        const ring = it.tag && marks?.[it.tag] ? COLOUR_CSS[marks[it.tag]] : undefined;
        return (
          <span
            key={k}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full leading-none"
            style={{ left: `${it.x}%`, top: `${it.y}%`, fontSize: `${it.size ?? 2}rem`, mixBlendMode: "multiply", boxShadow: ring ? `0 0 0 0.12em ${ring}, 0 0 0 0.2em white` : undefined, background: ring ? `${ring}55` : undefined }}
            aria-hidden="true"
          >
            <Illustration value={it.e} />
            {it.tag ? (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[11px] font-black text-white" style={{ fontSize: "11px" }}>
                {it.tag}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
