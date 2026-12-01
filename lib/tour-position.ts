export type TourRect = { top: number; left: number; width: number; height: number };
/** Prefer beside the target; use above/below on narrow screens and clamp every edge. */
export function tourPosition(target: TourRect | null, card: { width: number; height: number }, viewport: { width: number; height: number }) {
  const margin = 12, gap = 20;
  const width = Math.min(card.width, viewport.width - margin * 2);
  const height = Math.min(card.height, viewport.height - margin * 2);
  const clampX = (x: number) => Math.max(margin, Math.min(x, viewport.width - width - margin));
  const clampY = (y: number) => Math.max(margin, Math.min(y, viewport.height - height - margin));
  if (!target) return { left: clampX((viewport.width - width) / 2), top: clampY((viewport.height - height) / 2), maxHeight: viewport.height - margin * 2, side: "center" as const };
  const right = target.left + target.width, bottom = target.top + target.height;
  if (right + gap + width <= viewport.width - margin) return { left: right + gap, top: clampY(target.top + target.height / 2 - height / 2), maxHeight: viewport.height - margin * 2, side: "right" as const };
  if (target.left - gap - width >= margin) return { left: target.left - gap - width, top: clampY(target.top + target.height / 2 - height / 2), maxHeight: viewport.height - margin * 2, side: "left" as const };
  const below = viewport.height - bottom - margin - gap;
  const above = target.top - margin - gap;
  const useBelow = below >= height || below >= above;
  const maxHeight = Math.max(80, useBelow ? below : above);
  const fittedHeight = Math.min(height, maxHeight);
  return { left: clampX(target.left + target.width / 2 - width / 2), top: Math.max(margin, Math.min(useBelow ? bottom + gap : target.top - gap - fittedHeight, viewport.height - fittedHeight - margin)), maxHeight, side: useBelow ? "bottom" as const : "top" as const };
}

/** Equivalent entry points in the main dashboard and exam-specific sidebar. */
export function tourTargetHrefs(href: string): string[] {
  if (href.endsWith("/konular") || href === "/dashboard/konu-anlatimi") return [href, "/dashboard/konu-anlatimi", "/dashboard/ogren"];
  if (href.endsWith("/denemeler") || href === "/dashboard/soru-coz") return [href, "/dashboard/mock-exam", "/dashboard/soru-coz"];
  if (href.endsWith("/canli-dersler") || href === "/group-lessons") return [href, "/dashboard/live-sessions", "/group-lessons"];
  if (href === "/dashboard/calisma-suresi") return [href, "/dashboard/gelisimim"];
  if (/^\/exams\/[^/]+$/.test(href) || href === "/dashboard/sinavlarim") return [href, "/dashboard/sinavlarim", "/exams"];
  return [href];
}
