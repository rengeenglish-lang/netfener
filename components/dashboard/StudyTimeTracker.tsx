"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { formatStudyTime, IDLE_MS, studyCategory, type StudyCategory } from "@/lib/study-time";

/** One tracker across navigation. Timers are estimates of active engagement, not proof of learning. */
export function StudyTimeTracker() {
  const path = usePathname();
  const [display, setDisplay] = useState<{ seconds: number; paused: boolean; error: boolean } | null>(null);
  useEffect(() => {
    const routeCategory = studyCategory(path);
    const topicPage = ["/dashboard/konu-anlatimi", "/konu-anlatim"].includes(path);
    if (!routeCategory && !topicPage) return;
    let id = crypto.randomUUID();
    let category: StudyCategory | null = null;
    let marker = "";
    let pending = 0;
    let total = 0;
    let lastActive = Date.now();
    let lastTick = Date.now();
    let reportStart = lastTick;
    let stopped = false;
    let authenticated = false;
    let disposed = false;
    let error = false;
    const flush = (initialize = false) => {
      if (!category || stopped || (!initialize && !pending)) return;
      const end = Date.now();
      const payload = JSON.stringify({ id, category, path, start: reportStart, end, seconds: pending });
      pending = 0;
      reportStart = end;
      const send = () => fetch("/api/study-time", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true });
      void send().catch(() => send()).then(response => {
        if (disposed) return;
        if (response.status === 401 || response.status === 403) { stopped = true; setDisplay(null); return; }
        authenticated = response.ok;
        error = !response.ok;
      }).catch(() => { error = true; });
    };
    const active = () => { lastActive = Date.now(); };
    const hidden = () => { if (document.visibilityState === "hidden") flush(); };
    const pagehide = () => flush();
    const tick = window.setInterval(() => {
      if (stopped) return;
      const now = Date.now();
      const nextMarker = routeCategory ?? document.body.dataset.studyTopic ?? "";
      if (nextMarker !== marker) {
        flush();
        marker = nextMarker;
        category = routeCategory ?? (marker ? "MATERIAL" : null);
        id = crypto.randomUUID(); total = 0; pending = 0; reportStart = now; lastActive = now; lastTick = now;
        if (category) flush(true);
      }
      const visible = document.visibilityState === "visible" && document.hasFocus();
      const playing = visible && Array.from(document.querySelectorAll("video,audio")).some(el => { const media = el as HTMLMediaElement; return !media.paused && !media.ended && media.readyState >= 2; });
      const paused = !visible || (!playing && now - lastActive > IDLE_MS);
      // Never turn a suspended/throttled timer into a long study interval.
      if (category && !paused && now - lastTick <= 2500) { pending += 1; total += 1; }
      lastTick = now;
      if (pending >= 30 || paused) flush();
      if (authenticated && category) setDisplay({ seconds: total, paused, error });
      else setDisplay(null);
    }, 1000);
    const events = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;
    for (const event of events) window.addEventListener(event, active, { passive: true });
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", pagehide);
    return () => {
      flush(); disposed = true; clearInterval(tick);
      for (const event of events) window.removeEventListener(event, active);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", pagehide);
    };
  }, [path]);
  if (!display || (!studyCategory(path) && !["/dashboard/konu-anlatimi", "/konu-anlatim"].includes(path))) return null;
  return <aside className="fixed bottom-20 left-3 z-30 max-w-[220px] rounded-xl border bg-[color:var(--background)] px-3 py-2 text-xs shadow-md sm:left-6" aria-label="Çalışma süresi">
    <Link href="/dashboard/calisma-suresi" className="font-bold underline focus-visible:outline-2">Bu çalışma: {formatStudyTime(display.seconds)}</Link>
    <p>{display.error ? "Kayıt bağlantısı kesildi; bazı süreler kaydedilemeyebilir." : display.paused ? "Duraklatıldı · Çalışmaya dönünce devam eder" : "Aktif süre · 30 saniyede bir kaydedilir"}</p>
  </aside>;
}
