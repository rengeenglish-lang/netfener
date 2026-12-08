"use client";

import { useEffect, useState } from "react";

/**
 * Line reader: dims the screen except a reading band that follows the pointer. Clicks pass
 * through. Alt+↑ / Alt+↓ move it with the keyboard; Alt+Shift+↑ / ↓ make it taller or shorter.
 */
export function LineReader({ contrast }: { contrast: boolean }) {
  const [y, setY] = useState(240);
  const [height, setHeight] = useState(64);

  useEffect(() => {
    const move = (e: PointerEvent) => setY(e.clientY);
    const key = (e: KeyboardEvent) => {
      if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
      e.preventDefault();
      const dir = e.key === "ArrowUp" ? -1 : 1;
      if (e.shiftKey) setHeight((h) => Math.min(Math.max(h + dir * 16, 28), 240));
      else setY((v) => Math.min(Math.max(v + dir * 28, 0), window.innerHeight));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", key);
    };
  }, []);

  const shade = contrast ? "bg-black/80" : "bg-slate-900/45";
  const top = Math.max(0, y - height / 2);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[72]">
      <div className={`absolute inset-x-0 top-0 ${shade}`} style={{ height: top }} />
      <div className={`absolute inset-x-0 border-y-2 ${contrast ? "border-yellow-200" : "border-[color:var(--brand)]"}`} style={{ top, height }} />
      <div className={`absolute inset-x-0 bottom-0 ${shade}`} style={{ top: top + height }} />
    </div>
  );
}
