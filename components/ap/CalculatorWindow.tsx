"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GripHorizontal, Minus, Plus, RotateCcw, X } from "lucide-react";
import { calculate } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const COLOURS = ["#2563eb", "#dc2626", "#16a34a"];

/**
 * The exam calculator: a window the student can drag anywhere (or move with the arrow keys on its
 * title bar), with a scientific and a graphing mode.
 */
export function CalculatorWindow({ contrast, onClose }: { contrast: boolean; onClose: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [tab, setTab] = useState<"sci" | "graph">("sci");
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const win = useRef<HTMLDivElement>(null);

  // Start at the right edge, below the top bar.
  useEffect(() => {
    const w = win.current?.offsetWidth ?? 380;
    setPos({ x: Math.max(8, window.innerWidth - w - 24), y: 80 });
  }, []);

  const clamp = (x: number, y: number) => {
    const w = win.current?.offsetWidth ?? 380;
    const h = win.current?.offsetHeight ?? 400;
    return { x: Math.min(Math.max(0, x), window.innerWidth - w), y: Math.min(Math.max(0, y), window.innerHeight - Math.min(h, 60)) };
  };

  return (
    <div
      ref={win}
      role="dialog"
      aria-label={L("Hesap makinesi", "Calculator")}
      style={{ left: pos.x, top: pos.y }}
      className={`fixed z-[75] w-[380px] max-w-[calc(100vw-16px)] rounded-2xl border shadow-2xl ${contrast ? "border-yellow-200 bg-black text-yellow-100" : "bg-white text-slate-900"}`}
    >
      <div
        tabIndex={0}
        aria-label={L("Hesap makinesini taşıyın: sürükleyin ya da ok tuşlarını kullanın", "Move calculator: drag, or use the arrow keys")}
        onPointerDown={(e) => {
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => drag.current && setPos(clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy))}
        onPointerUp={() => (drag.current = null)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 50 : 15;
          const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
          if (move) {
            e.preventDefault();
            setPos((p) => clamp(p.x + move[0], p.y + move[1]));
          }
        }}
        className="flex cursor-move touch-none select-none items-center gap-2 rounded-t-2xl border-b px-3 py-2 focus-ring"
      >
        <GripHorizontal size={16} aria-hidden="true" className="opacity-60" />
        <span className="text-sm font-black">{L("Hesap makinesi", "Calculator")}</span>
        <div role="tablist" aria-label={L("Hesap makinesi modu", "Calculator mode")} className="ml-auto flex gap-1" onPointerDown={(e) => e.stopPropagation()}>
          {(["sci", "graph"] as const).map((t) => (
            <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-md px-2 py-0.5 text-xs font-bold ${tab === t ? "bg-[color:var(--brand)] text-white" : "border"}`}>
              {t === "sci" ? L("Bilimsel", "Scientific") : L("Grafik", "Graphing")}
            </button>
          ))}
        </div>
        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={onClose} aria-label={L("Hesap makinesini kapat", "Close calculator")} className="rounded p-1 focus-ring"><X size={16} aria-hidden="true" /></button>
      </div>
      <div className="p-3">{tab === "sci" ? <Scientific contrast={contrast} /> : <Graphing contrast={contrast} />}</div>
    </div>
  );
}

function Scientific({ contrast }: { contrast: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [expr, setExpr] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const result = useMemo(() => (expr ? calculate(expr) : null), [expr]);
  const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "-", "0", ".", "^", "+", "(", ")", "sqrt(", "pi"];
  const commit = () => {
    if (result === null) return;
    setHistory((h) => [`${expr} = ${result}`, ...h].slice(0, 5));
    setExpr(String(result));
  };
  return (
    <div>
      <label htmlFor="ap-calc" className="sr-only">{L("İfade", "Expression")}</label>
      <input id="ap-calc" value={expr} onChange={(e) => setExpr(e.target.value)} onKeyDown={(e) => e.key === "Enter" && commit()} className={`w-full rounded-lg border px-2 py-2 font-mono ${contrast ? "border-yellow-200 bg-black" : "bg-white text-slate-900"}`} autoComplete="off" />
      <p aria-live="polite" className="mt-1 h-5 text-right font-mono text-sm">{expr ? (result === null ? "—" : `= ${result}`) : ""}</p>
      <div className="mt-2 grid grid-cols-4 gap-1">
        {keys.map((k) => <button key={k} type="button" onClick={() => setExpr((e) => e + k)} className="rounded-md border py-1.5 text-sm font-bold">{k.replace("(", "")}</button>)}
        <button type="button" onClick={() => setExpr("")} className="rounded-md border py-1.5 text-sm font-bold">C</button>
        <button type="button" onClick={() => setExpr((e) => e.slice(0, -1))} className="rounded-md border py-1.5 text-sm font-bold" aria-label="Delete">⌫</button>
        <button type="button" onClick={commit} className="col-span-2 rounded-md bg-[color:var(--brand)] py-1.5 text-sm font-black text-white">=</button>
      </div>
      <p className="mt-2 text-[11px] opacity-70">{L("sin, cos, tan (radyan), log, ln, abs ve sqrt da yazabilirsiniz.", "You can also type sin, cos, tan (radians), log, ln, abs and sqrt.")}</p>
      {history.length ? <ul className="mt-2 space-y-0.5 font-mono text-xs opacity-80">{history.map((h, i) => <li key={i}>{h}</li>)}</ul> : null}
    </div>
  );
}

/** Up to three functions of x on a zoomable, draggable grid, with a value table at a chosen x. */
function Graphing({ contrast }: { contrast: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [fns, setFns] = useState(["x^2", "", ""]);
  const [view, setView] = useState({ cx: 0, cy: 0, scale: 10 }); // scale = half-width in units
  const [probe, setProbe] = useState("1");
  const canvas = useRef<HTMLCanvasElement>(null);
  const pan = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const W = 352;
  const H = 260;

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = W * dpr;
    c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const unit = W / (2 * view.scale);
    const toX = (x: number) => W / 2 + (x - view.cx) * unit;
    const toY = (y: number) => H / 2 - (y - view.cy) * unit;
    ctx.fillStyle = contrast ? "#000" : "#fff";
    ctx.fillRect(0, 0, W, H);
    // Grid lines at a tidy step.
    const raw = view.scale / 5;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
    ctx.strokeStyle = contrast ? "#333" : "#e5e7eb";
    ctx.lineWidth = 1;
    ctx.font = "10px sans-serif";
    ctx.fillStyle = contrast ? "#fde68a" : "#6b7280";
    const x0 = view.cx - W / 2 / unit;
    const y0 = view.cy - H / 2 / unit;
    for (let gx = Math.ceil(x0 / step) * step; gx <= x0 + W / unit; gx += step) {
      ctx.beginPath(); ctx.moveTo(toX(gx), 0); ctx.lineTo(toX(gx), H); ctx.stroke();
      if (Math.abs(gx) > step / 2) ctx.fillText(String(+gx.toPrecision(4)), toX(gx) + 2, Math.min(Math.max(toY(0) + 11, 11), H - 2));
    }
    for (let gy = Math.ceil(y0 / step) * step; gy <= y0 + H / unit; gy += step) {
      ctx.beginPath(); ctx.moveTo(0, toY(gy)); ctx.lineTo(W, toY(gy)); ctx.stroke();
      if (Math.abs(gy) > step / 2) ctx.fillText(String(+gy.toPrecision(4)), Math.min(Math.max(toX(0) + 3, 2), W - 30), toY(gy) - 2);
    }
    ctx.strokeStyle = contrast ? "#fde68a" : "#111827";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), H); ctx.moveTo(0, toY(0)); ctx.lineTo(W, toY(0)); ctx.stroke();
    // The curves: break the line where the function is undefined or jumps off screen.
    fns.forEach((f, i) => {
      if (!f.trim()) return;
      ctx.strokeStyle = COLOURS[i];
      ctx.lineWidth = 2;
      ctx.beginPath();
      let drawing = false;
      for (let px = 0; px <= W; px += 1) {
        const y = calculate(f, { x: view.cx + (px - W / 2) / unit });
        const py = y === null ? NaN : toY(y);
        if (!Number.isFinite(py) || py < -H || py > 2 * H) {
          drawing = false;
          continue;
        }
        if (drawing) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
        drawing = true;
      }
      ctx.stroke();
    });
  }, [contrast, fns, view]);

  const zoom = (factor: number) => setView((v) => ({ ...v, scale: Math.min(Math.max(v.scale * factor, 0.01), 10_000) }));
  const px = Number(probe);
  return (
    <div>
      <div className="space-y-1">
        {fns.map((f, i) => (
          <label key={i} className="flex items-center gap-2 font-mono text-sm">
            <span className="w-10 shrink-0 font-bold" style={{ color: COLOURS[i] }}>y{i + 1} =</span>
            <input value={f} onChange={(e) => setFns(fns.map((g, j) => (j === i ? e.target.value : g)))} aria-label={L(`x’e bağlı y${i + 1} fonksiyonu`, `Function y${i + 1} of x`)} className={`w-full rounded-md border px-2 py-1 ${f.trim() && calculate(f, { x: 0.5 }) === null && calculate(f, { x: 2 }) === null ? "border-red-500" : ""} ${contrast ? "bg-black" : "bg-white text-slate-900"}`} autoComplete="off" />
          </label>
        ))}
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label={L(`Grafik: ${fns.filter((f) => f.trim()).map((f, i) => `y${i + 1} = ${f}`).join(", ") || "fonksiyon yok"}`, `Graph of ${fns.filter((f) => f.trim()).map((f, i) => `y${i + 1} = ${f}`).join(", ") || "no functions"}`)}
        style={{ width: W, height: H }}
        className="mt-2 max-w-full cursor-grab touch-none rounded-lg border"
        onPointerDown={(e) => {
          pan.current = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!pan.current) return;
          const unit = W / (2 * view.scale);
          const start = pan.current;
          setView((v) => ({ ...v, cx: start.cx - (e.clientX - start.x) / unit, cy: start.cy + (e.clientY - start.y) / unit }));
        }}
        onPointerUp={() => (pan.current = null)}
        onWheel={(e) => zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2)}
      />
      <div className="mt-2 flex items-center gap-1">
        <button type="button" onClick={() => zoom(1 / 1.5)} aria-label={L("Yakınlaştır", "Zoom in")} className="rounded-md border p-1.5"><Plus size={14} aria-hidden="true" /></button>
        <button type="button" onClick={() => zoom(1.5)} aria-label={L("Uzaklaştır", "Zoom out")} className="rounded-md border p-1.5"><Minus size={14} aria-hidden="true" /></button>
        <button type="button" onClick={() => setView({ cx: 0, cy: 0, scale: 10 })} aria-label={L("Görünümü sıfırla", "Reset view")} className="rounded-md border p-1.5"><RotateCcw size={14} aria-hidden="true" /></button>
        <label className="ml-auto flex items-center gap-1 font-mono text-xs">
          x =
          <input value={probe} onChange={(e) => setProbe(e.target.value)} aria-label={L("Tablo için x değeri", "Value of x for the table")} className={`w-16 rounded-md border px-1.5 py-1 ${contrast ? "bg-black" : "bg-white text-slate-900"}`} />
        </label>
      </div>
      <ul aria-live="polite" className="mt-1 space-y-0.5 font-mono text-xs">
        {fns.map((f, i) => (f.trim() && Number.isFinite(px) ? <li key={i} style={{ color: COLOURS[i] }}>y{i + 1}({probe}) = {calculate(f, { x: px }) ?? "undefined"}</li> : null))}
      </ul>
    </div>
  );
}
