"use client";

import { useState } from "react";

export type TrendDatum = { id: string; label: string; value: number; detail: string };

const W = 560;
const H = 220;
const PAD = { top: 16, right: 20, bottom: 30, left: 40 };

/**
 * One student's progress on one Cambridge paper: a single 2px line over attempts, oldest to newest.
 * Shields (1–5) or Cambridge Scale points on one y axis; hover or focus a point for its details.
 */
export function TrendChart({ data, min, max, step, unit, title }: { data: TrendDatum[]; min: number; max: number; step: number; unit: string; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * innerH;
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const shown = active ?? null;
  // Label only the first and the last x positions, plus the hovered one, so labels never collide.
  const labelled = new Set([0, data.length - 1]);

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${d.value} ${unit}`).join(", ")}`} onMouseLeave={() => setActive(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
            <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--muted)">{t}</text>
          </g>
        ))}
        {data.map((d, i) =>
          labelled.has(i) || i === shown ? (
            <text key={`x${d.id}`} x={x(i)} y={H - 8} textAnchor={data.length === 1 ? "middle" : i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} fontSize={11} fill="var(--muted)">{d.label}</text>
          ) : null,
        )}
        {shown !== null ? <line x1={x(shown)} x2={x(shown)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--border-strong, var(--muted))" strokeWidth={1} strokeDasharray="3 3" /> : null}
        {data.length > 1 ? <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" /> : null}
        {data.map((d, i) => (
          <g key={d.id}>
            {/* A wide invisible column makes each point easy to hover. */}
            <rect x={x(i) - innerW / Math.max(2, data.length) / 2} y={PAD.top} width={innerW / Math.max(2, data.length)} height={innerH} fill="transparent" onMouseEnter={() => setActive(i)} />
            <circle
              cx={x(i)}
              cy={y(d.value)}
              r={i === shown ? 6 : 4.5}
              fill="var(--accent)"
              stroke="var(--surface)"
              strokeWidth={2}
              tabIndex={0}
              aria-label={`${d.label}: ${d.detail}`}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onMouseEnter={() => setActive(i)}
            />
          </g>
        ))}
      </svg>
      {shown !== null ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2 text-xs shadow-lg"
          style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(data[shown].value) / H) * 100}%`, marginTop: -10 }}
        >
          <p className="font-bold text-[color:var(--foreground)]">{data[shown].label}</p>
          <p className="text-[color:var(--muted)]">{data[shown].detail}</p>
        </div>
      ) : null}
    </figure>
  );
}
