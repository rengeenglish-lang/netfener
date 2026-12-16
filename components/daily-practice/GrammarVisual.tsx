import { grammarVisuals } from "@/lib/daily-practice/grammar-visuals";
import ZoomBox from "./ZoomBox";
import type { Block, BlockRole, Branch, Card, Link, Mark, Visual } from "@/lib/daily-practice/grammar-visuals/types";

/**
 * Small explanatory diagrams for grammar lessons: timelines for tenses, bars for comparison,
 * quantity and certainty scales, rule signs and a route map. Plain SVG in the site theme colours,
 * readable at phone width, and every diagram has a text alternative.
 */

const INK = "var(--foreground)";
const ACCENT = "var(--accent)";
const SPARK = "#ffc22e";
const SOFT = "var(--accent-soft)";
const MUTED = "color-mix(in srgb, var(--foreground) 45%, var(--surface))";



const HTML_TYPES = new Set<Visual["type"]>(["cards", "builder", "branches", "links"]);

export default function GrammarVisual({ id, locale = "en" }: { id: string; locale?: string }) {
  const visual = grammarVisuals[id];
  if (!visual) return null;
  const html = HTML_TYPES.has(visual.type);
  return (
    <ZoomBox label={locale === "tr" ? "resim" : "the picture"} locale={locale}>
    <figure className="my-5 overflow-hidden rounded-2xl border border-[color:var(--border)] bg-[color:var(--accent-soft)] p-3 sm:p-5" lang="en">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--accent-strong)]">See it</p>
      <div role="img" aria-label={visual.alt} className={html ? "" : "-mx-1 overflow-x-auto px-1 pb-1 [&>svg]:min-w-[520px]"}>
        <Diagram visual={visual} />
      </div>
      <figcaption className="mt-3 text-sm font-semibold leading-6 text-[color:var(--foreground)]">{visual.caption}</figcaption>
    </figure>
    </ZoomBox>
  );
}

function Diagram({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case "timeline": return <Timeline now={visual.now} marks={visual.marks} />;
    case "bars": return <Bars bars={visual.bars} />;
    case "scale": return <Scale stops={visual.stops} />;
    case "count": return <Count />;
    case "gauge": return <Gauge />;
    case "signs": return <Signs signs={visual.signs} />;
    case "route": return <Route />;
    case "owners": return <Owners />;
    case "cards": return <Cards cards={visual.cards} />;
    case "builder": return <Builder rows={visual.rows} />;
    case "branches": return <Branches branches={visual.branches} />;
    case "links": return <Links links={visual.links} />;
    case "place": return <Place />;
    case "calendar": return <Calendar />;
  }
}

const W = 640;
const x = (pct: number) => 30 + (pct / 100) * (W - 60);
const text = { fontFamily: "inherit", fontSize: 13, fontWeight: 700, fill: INK } as const;

function Timeline({ now, marks }: { now: number; marks: Mark[] }) {
  const y = 96;
  // Point labels sit above the line; bump one up a row when it would collide with the previous one.
  const placed: number[] = [];
  return (
    <svg viewBox={`0 0 ${W} 176`} className="h-auto w-full" aria-hidden>
      <defs>
        <marker id="gv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill={ACCENT} /></marker>
        <marker id="gv-line-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 10 5 0 10z" fill={MUTED} /></marker>
      </defs>
      <line x1={x(0)} y1={y} x2={x(100)} y2={y} stroke={MUTED} strokeWidth="2.5" markerEnd="url(#gv-line-end)" />
      <text x={x(0)} y={y + 34} {...text} fill={MUTED} fontSize={11} letterSpacing="1.5">PAST</text>
      <text x={x(100)} y={y + 34} {...text} fill={MUTED} fontSize={11} letterSpacing="1.5" textAnchor="end">FUTURE</text>
      <line x1={x(now)} y1={y - 44} x2={x(now)} y2={y + 18} stroke={INK} strokeWidth="2" strokeDasharray="4 4" />
      <rect x={x(now) - 26} y={y + 20} width="52" height="22" rx="11" fill={INK} />
      <text x={x(now)} y={y + 35} {...text} fill="var(--surface)" fontSize={11} textAnchor="middle" letterSpacing="1">NOW</text>
      {marks.map((mark, index) => {
        if (mark.kind === "span") {
          return <g key={index}>
            <rect x={x(mark.from)} y={y - 9} width={x(mark.to) - x(mark.from)} height="18" rx="9" fill={ACCENT} opacity=".85" />
            <text x={(x(mark.from) + x(mark.to)) / 2} y={y + 62} {...text} fill={ACCENT} textAnchor="middle">{mark.label}</text>
          </g>;
        }
        if (mark.kind === "repeat") {
          const dots = Array.from({ length: 9 }, (_, i) => mark.from + ((mark.to - mark.from) * i) / 8);
          return <g key={index}>
            {dots.map((d) => <circle key={d} cx={x(d)} cy={y} r="5" fill={ACCENT} opacity=".45" />)}
            <text x={x(mark.from)} y={y - 22} {...text} fontWeight={600}>{mark.label}</text>
          </g>;
        }
        if (mark.kind === "arrow") {
          return <g key={index}>
            <path d={`M${x(mark.from)} ${y - 30} C ${(x(mark.from) + x(mark.to)) / 2} ${y - 70}, ${(x(mark.from) + x(mark.to)) / 2} ${y - 70}, ${x(mark.to)} ${y - 30}`} fill="none" stroke={ACCENT} strokeWidth="2.5" markerEnd="url(#gv-arrow)" />
            <text x={(x(mark.from) + x(mark.to)) / 2} y={y - 66} {...text} fill={ACCENT} textAnchor="middle">{mark.label}</text>
          </g>;
        }
        const near = placed.some((p) => Math.abs(p - mark.at) < 26);
        placed.push(mark.at);
        const fill = mark.tone === "spark" ? SPARK : ACCENT;
        return <g key={index}>
          <circle cx={x(mark.at)} cy={y} r="10" fill={mark.hollow ? "var(--surface)" : fill} stroke={fill} strokeWidth="4" />
          <text x={x(mark.at)} y={near ? y - 44 : y - 22} {...text} textAnchor="middle">{mark.label}</text>
        </g>;
      })}
    </svg>
  );
}

function Bars({ bars }: { bars: { label: string; value: number; highlight?: boolean }[] }) {
  const slot = (W - 120) / bars.length;
  return (
    <svg viewBox={`0 0 ${W} 190`} className="h-auto w-full" aria-hidden>
      <line x1="40" y1="160" x2={W - 40} y2="160" stroke={MUTED} strokeWidth="2" />
      {bars.map((bar, i) => {
        const h = (bar.value / 100) * 130;
        const cx = 60 + slot * i + slot / 2;
        return <g key={bar.label}>
          <rect x={cx - 38} y={160 - h} width="76" height={h} rx="10" fill={bar.highlight ? ACCENT : SOFT} stroke={bar.highlight ? ACCENT : "color-mix(in srgb, var(--accent) 17%, var(--surface))"} strokeWidth="2" />
          <text x={cx} y="180" {...text} textAnchor="middle">{bar.label}</text>
        </g>;
      })}
    </svg>
  );
}

function Scale({ stops }: { stops: { at: number; label: string; note: string }[] }) {
  return (
    <svg viewBox={`0 0 ${W} 130`} className="h-auto w-full" aria-hidden>
      <defs><linearGradient id="gv-scale" x1="0" x2="1"><stop offset="0" stopColor="color-mix(in srgb, var(--accent) 13%, var(--surface))" /><stop offset="1" stopColor={ACCENT} /></linearGradient></defs>
      <rect x={x(0)} y="56" width={x(100) - x(0)} height="16" rx="8" fill="url(#gv-scale)" />
      {stops.map((stop, i) => (
        <g key={stop.label}>
          <circle cx={x(stop.at)} cy="64" r="13" fill="var(--surface)" stroke={i === 1 ? SPARK : ACCENT} strokeWidth="5" />
          <text x={x(stop.at)} y="38" {...text} textAnchor={i === 0 ? "start" : i === stops.length - 1 ? "end" : "middle"}>{stop.label}</text>
          <text x={x(stop.at)} y="102" {...text} fontWeight={600} fill="color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))" textAnchor={i === 0 ? "start" : i === stops.length - 1 ? "end" : "middle"}>{stop.note}</text>
        </g>
      ))}
    </svg>
  );
}

function Apple({ cx, cy }: { cx: number; cy: number }) {
  return <g><circle cx={cx} cy={cy} r="17" fill="color-mix(in srgb, #eb1414 80%, var(--surface))" /><path d={`M${cx} ${cy - 17} q4 -10 10 -10`} stroke="color-mix(in srgb, #166534 78%, var(--foreground))" strokeWidth="3" fill="none" /><ellipse cx={cx - 6} cy={cy - 6} rx="4" ry="6" fill="var(--surface)" opacity=".35" /></g>;
}

function Count() {
  return (
    <svg viewBox={`0 0 ${W} 180`} className="h-auto w-full" aria-hidden>
      <defs>
        <pattern id="gv-rice" width="14" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
          <rect width="14" height="10" fill="color-mix(in srgb, #f5c20a 10%, var(--surface))" />
          <ellipse cx="4" cy="3" rx="3.5" ry="1.6" fill="color-mix(in srgb, #cca633 45%, var(--surface))" />
          <ellipse cx="11" cy="8" rx="3.5" ry="1.6" fill="color-mix(in srgb, #cca633 45%, var(--surface))" />
        </pattern>
      </defs>
      {[0, 1, 2, 3].map((i) => <Apple key={i} cx={70 + i * 52} cy={i % 2 ? 104 : 90} />)}
      <text x="148" y="160" {...text} textAnchor="middle">apples: 1, 2, 3, 4…</text>
      <text x="148" y="40" {...text} fill={ACCENT} textAnchor="middle">COUNTABLE · how many?</text>
      <line x1="320" y1="30" x2="320" y2="160" stroke="color-mix(in srgb, var(--accent) 23%, var(--surface))" strokeDasharray="5 5" />
      <ellipse cx="515" cy="130" rx="92" ry="9" fill="color-mix(in srgb, var(--accent) 13%, var(--surface))" />
      <path d="M430 128 Q 515 52 600 128 Z" fill="url(#gv-rice)" stroke="color-mix(in srgb, #c6a439 67%, var(--surface))" strokeWidth="2" />
      <text x="515" y="160" {...text} textAnchor="middle">rice: some, a bag of…</text>
      <text x="515" y="40" {...text} fill={ACCENT} textAnchor="middle">UNCOUNTABLE · how much?</text>
    </svg>
  );
}

function Gauge() {
  const zones = [{ from: 0, to: 33, color: "color-mix(in srgb, #fbc904 47%, var(--surface))", label: "not big enough" }, { from: 33, to: 66, color: "color-mix(in srgb, #1ee165 54%, var(--surface))", label: "big enough" }, { from: 66, to: 100, color: "color-mix(in srgb, #f70808 36%, var(--surface))", label: "too big" }];
  return (
    <svg viewBox={`0 0 ${W} 120`} className="h-auto w-full" aria-hidden>
      {zones.map((z) => <g key={z.label}>
        <rect x={x(z.from) + 2} y="40" width={x(z.to) - x(z.from) - 4} height="26" rx="13" fill={z.color} />
        <text x={(x(z.from) + x(z.to)) / 2} y="94" {...text} textAnchor="middle">{z.label}</text>
      </g>)}
      <path d={`M${x(50)} 34 l-9 -14 h18z`} fill={INK} />
    </svg>
  );
}

function Signs({ signs }: { signs: { kind: "must" | "mustnt" | "optional" | "advice"; label: string; note: string }[] }) {
  const slot = (W - 40) / signs.length;
  return (
    <svg viewBox={`0 0 ${W} 170`} className="h-auto w-full" aria-hidden>
      {signs.map((sign, i) => {
        const cx = 20 + slot * i + slot / 2;
        return <g key={sign.label}>
          {sign.kind === "must" && <><circle cx={cx} cy="62" r="40" fill={ACCENT} /><path d={`M${cx - 16} ${62} l11 12 22 -26`} stroke="var(--surface)" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
          {sign.kind === "mustnt" && <><circle cx={cx} cy="62" r="40" fill="var(--surface)" stroke="color-mix(in srgb, #dc2626 78%, var(--foreground))" strokeWidth="9" /><line x1={cx - 27} y1={62 + 27} x2={cx + 27} y2={62 - 27} stroke="color-mix(in srgb, #dc2626 78%, var(--foreground))" strokeWidth="9" /></>}
          {sign.kind === "optional" && <><circle cx={cx} cy="62" r="40" fill="color-mix(in srgb, var(--accent) 6%, var(--surface))" stroke={MUTED} strokeWidth="4" strokeDasharray="7 6" /><text x={cx} y="72" {...text} fontSize={28} fill={MUTED} textAnchor="middle">?</text></>}
          {sign.kind === "advice" && <><rect x={cx - 40} y="22" width="80" height="80" rx="20" fill={SPARK} /><text x={cx} y="76" {...text} fontSize={34} fill={INK} textAnchor="middle">!</text></>}
          <text x={cx} y="130" {...text} fontSize={15} textAnchor="middle">{sign.label}</text>
          <text x={cx} y="152" {...text} fontWeight={600} fill="color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))" textAnchor="middle">{sign.note}</text>
        </g>;
      })}
    </svg>
  );
}

function Route() {
  return (
    <svg viewBox={`0 0 ${W} 230`} className="h-auto w-full" aria-hidden>
      <defs><marker id="gv-route" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill={ACCENT} /></marker></defs>
      {/* River across the map, with one bridge. */}
      <rect x="0" y="98" width={W} height="34" fill="color-mix(in srgb, var(--accent) 18%, var(--surface))" />
      <text x="16" y="120" {...text} fontSize={11} fill="var(--accent-strong)" fontWeight={600}>river</text>
      <rect x="203" y="90" width="34" height="50" rx="4" fill="color-mix(in srgb, var(--accent) 23%, var(--surface))" stroke="color-mix(in srgb, var(--accent) 51%, var(--surface))" strokeWidth="2" />
      {/* Places on the far side. */}
      <rect x="272" y="146" width="122" height="62" rx="18" fill="color-mix(in srgb, #1be461 30%, var(--surface))" /><text x="333" y="200" {...text} fontSize={12} textAnchor="middle" fill="color-mix(in srgb, #166534 78%, var(--foreground))">park</text>
      <rect x="430" y="146" width="62" height="18" rx="5" fill="color-mix(in srgb, var(--accent) 13%, var(--surface))" /><text x="461" y="160" {...text} fontSize={11} textAnchor="middle">bank</text>
      <rect x="540" y="146" width="86" height="64" rx="8" fill={INK} /><text x="583" y="164" {...text} fontSize={12} fill="var(--surface)" textAnchor="middle">station</text>
      {/* The route: along → across → through → past → into. */}
      <path d="M24 76 H 200 Q 220 76 220 92 V 162 Q 220 178 236 178 H 572" stroke={ACCENT} strokeWidth="4" strokeDasharray="9 7" fill="none" markerEnd="url(#gv-route)" />
      <circle cx="24" cy="76" r="7" fill={SPARK} />
      <text x="112" y="62" {...text} fill={ACCENT} textAnchor="middle">along the river</text>
      <text x="160" y="160" {...text} fill={ACCENT} textAnchor="middle">across</text>
      <text x="333" y="140" {...text} fill={ACCENT} textAnchor="middle">through</text>
      <text x="461" y="200" {...text} fill={ACCENT} textAnchor="middle">past</text>
      <text x="583" y="226" {...text} fill={ACCENT} textAnchor="middle">into</text>
    </svg>
  );
}

function Owners() {
  const items = [
    { cx: 110, label: "mine", owner: "I", icon: "phone" },
    { cx: 320, label: "yours", owner: "you", icon: "key" },
    { cx: 530, label: "hers", owner: "she", icon: "bag" },
  ] as const;
  return (
    <svg viewBox={`0 0 ${W} 170`} className="h-auto w-full" aria-hidden>
      {items.map((item) => <g key={item.label}>
        {item.icon === "phone" && <rect x={item.cx - 22} y="28" width="44" height="76" rx="9" fill={INK} />}
        {item.icon === "key" && <><circle cx={item.cx - 16} cy="66" r="18" fill="none" stroke={SPARK} strokeWidth="8" /><path d={`M${item.cx + 2} 66 h40 m-10 0 v14 m-12 -14 v10`} stroke={SPARK} strokeWidth="8" fill="none" strokeLinecap="round" /></>}
        {item.icon === "bag" && <><path d={`M${item.cx - 20} 48 q20 -34 40 0`} stroke={ACCENT} strokeWidth="6" fill="none" /><rect x={item.cx - 34} y="46" width="68" height="58" rx="12" fill={ACCENT} /></>}
        <rect x={item.cx - 46} y="118" width="92" height="30" rx="15" fill="var(--surface)" stroke={ACCENT} strokeWidth="2" />
        <text x={item.cx} y="138" {...text} fontSize={15} fill={ACCENT} textAnchor="middle">{item.label}</text>
        <text x={item.cx} y="166" {...text} fontWeight={600} fill="color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))" textAnchor="middle" fontSize={12}>({item.owner})</text>
      </g>)}
    </svg>
  );
}

/* ---------- Picture cards (HTML so long text wraps on phones) ---------- */

const CARD_COLS: Record<number, string> = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-5", 6: "sm:grid-cols-6" };

function Cards({ cards }: { cards: Card[] }) {
  const cols = cards.length > 4 && cards.length !== 5 && cards.length !== 6 ? 4 : cards.length;
  return <div className={`grid grid-cols-2 gap-2.5 ${CARD_COLS[Math.min(cols, 6)] ?? "sm:grid-cols-4"}`}>
    {cards.map((card) => <div key={card.title + (card.chip ?? "")} className="flex flex-col items-center rounded-xl border border-[color:var(--border)] bg-white px-2.5 py-3 text-center shadow-sm">
      <span className="text-4xl leading-none" aria-hidden>{card.icon}</span>
      <strong className="mt-2 text-[15px] leading-tight text-[color:var(--foreground)]">{card.title}</strong>
      {card.chip && <span className="mt-1.5 rounded-full bg-[color:var(--accent)] px-2.5 py-0.5 text-sm font-bold text-[color:var(--on-accent)]">{card.chip}</span>}
      {card.note && <span className="mt-1.5 text-xs leading-snug text-slate-600">{card.note}</span>}
    </div>)}
  </div>;
}

/* ---------- Colour-coded sentence blocks ---------- */

const ROLE_STYLE: Record<BlockRole, { bg: string; border: string; color: string; name: string }> = {
  s: { bg: "color-mix(in srgb, var(--accent) 11%, var(--surface))", border: "color-mix(in srgb, var(--accent) 58%, var(--surface))", color: "color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))", name: "subject" },
  a: { bg: "color-mix(in srgb, #ffcb00 23%, var(--surface))", border: "color-mix(in srgb, #f59e0b 78%, var(--foreground))", color: "color-mix(in srgb, #78350f 78%, var(--foreground))", name: "helper verb" },
  v: { bg: "color-mix(in srgb, var(--accent) 7%, var(--surface))", border: ACCENT, color: "var(--accent-strong)", name: "main verb" },
  o: { bg: "color-mix(in srgb, var(--accent) 6%, var(--surface))", border: "color-mix(in srgb, var(--accent) 23%, var(--surface))", color: "color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))", name: "rest of the sentence" },
  n: { bg: "color-mix(in srgb, #f70808 12%, var(--surface))", border: "color-mix(in srgb, #eb1414 80%, var(--surface))", color: "color-mix(in srgb, #7f1d1d 78%, var(--foreground))", name: "not / negative" },
  w: { bg: "color-mix(in srgb, #14eb5e 15%, var(--surface))", border: "color-mix(in srgb, #22c55e 78%, var(--foreground))", color: "color-mix(in srgb, #14532d 78%, var(--foreground))", name: "question word" },
  m: { bg: "color-mix(in srgb, #ffcb00 23%, var(--surface))", border: "color-mix(in srgb, #f59e0b 78%, var(--foreground))", color: "color-mix(in srgb, #78350f 78%, var(--foreground))", name: "moved word" },
};

function Builder({ rows }: { rows: { label: string; blocks: Block[] }[] }) {
  const used = [...new Set(rows.flatMap((row) => row.blocks.map((block) => block.role)))];
  return <div className="grid gap-2.5">
    {rows.map((row) => <div key={row.label} className="grid gap-1.5 sm:grid-cols-[8.5rem_1fr] sm:items-center">
      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">{row.label}</span>
      <div className="flex flex-wrap gap-1.5">
        {row.blocks.map((block, index) => {
          const style = ROLE_STYLE[block.role];
          return <span key={index} className="rounded-lg px-2.5 py-1.5 text-[15px] font-semibold leading-tight"
            style={{ background: style.bg, color: style.color, border: `2px ${block.role === "m" ? "dashed" : "solid"} ${style.border}` }}>
            {block.role === "m" && <span aria-hidden className="mr-1">⤴</span>}{block.text}
          </span>;
        })}
      </div>
    </div>)}
    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 border-t border-[color:var(--border)] pt-2.5" aria-hidden>
      {used.map((role) => <span key={role} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
        <i className="inline-block h-3 w-3 rounded" style={{ background: ROLE_STYLE[role].bg, border: `2px ${role === "m" ? "dashed" : "solid"} ${ROLE_STYLE[role].border}` }} />
        {ROLE_STYLE[role].name}
      </span>)}
    </div>
  </div>;
}

/* ---------- If → result ---------- */

const TONE: Record<Branch["tone"], { icon: string; bg: string; border: string; dashed: boolean; word: string }> = {
  real: { icon: "✅", bg: "color-mix(in srgb, #18e786 8%, var(--surface))", border: "color-mix(in srgb, #10b981 78%, var(--foreground))", dashed: false, word: "real / possible" },
  unreal: { icon: "💭", bg: "color-mix(in srgb, var(--accent) 3%, var(--surface))", border: ACCENT, dashed: true, word: "imagined" },
  fact: { icon: "🔁", bg: "color-mix(in srgb, var(--accent) 5%, var(--surface))", border: "color-mix(in srgb, var(--accent) 58%, var(--surface))", dashed: false, word: "always true" },
};

function Branches({ branches }: { branches: Branch[] }) {
  return <div className="grid gap-3">
    {branches.map((branch) => {
      const tone = TONE[branch.tone];
      const box = { background: tone.bg, border: `2px ${tone.dashed ? "dashed" : "solid"} ${tone.border}` };
      return <div key={branch.condition + branch.result}>
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">{tone.icon} {branch.label ?? tone.word}</p>
        <div className="grid items-center gap-1.5 sm:grid-cols-[1fr_auto_1fr]">
          <span className="rounded-xl px-3 py-2 text-[15px] font-semibold text-[color:var(--foreground)]" style={box}>{branch.condition}</span>
          <span className="text-center text-xl font-bold text-[color:var(--accent-strong)]" aria-hidden>→</span>
          <span className="rounded-xl px-3 py-2 text-[15px] font-semibold text-[color:var(--foreground)]" style={box}>{branch.result}</span>
        </div>
      </div>;
    })}
  </div>;
}

/* ---------- Idea links ---------- */

const LINK_KIND: Record<Link["kind"], { icon: string; bg: string; color: string; name: string }> = {
  reason: { icon: "🔎", bg: "color-mix(in srgb, #0897f7 13%, var(--surface))", color: "color-mix(in srgb, #075985 78%, var(--foreground))", name: "reason" },
  result: { icon: "➡️", bg: "color-mix(in srgb, #14eb5e 15%, var(--surface))", color: "color-mix(in srgb, #166534 78%, var(--foreground))", name: "result" },
  contrast: { icon: "↔️", bg: "color-mix(in srgb, #f70808 12%, var(--surface))", color: "color-mix(in srgb, #991b1b 78%, var(--foreground))", name: "contrast" },
  addition: { icon: "➕", bg: "color-mix(in srgb, var(--accent) 7%, var(--surface))", color: "color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))", name: "addition" },
  condition: { icon: "🔀", bg: "color-mix(in srgb, #fbc904 22%, var(--surface))", color: "color-mix(in srgb, #92400e 78%, var(--foreground))", name: "condition" },
  time: { icon: "⏱️", bg: "color-mix(in srgb, var(--accent) 6%, var(--surface))", color: "color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))", name: "time" },
  purpose: { icon: "🎯", bg: "color-mix(in srgb, #e31c8e 11%, var(--surface))", color: "color-mix(in srgb, #9d174d 78%, var(--foreground))", name: "purpose" },
};

function Links({ links }: { links: Link[] }) {
  return <div className="grid gap-3">
    {links.map((link) => {
      const kind = LINK_KIND[link.kind];
      return <div key={link.left + link.joiner} className="grid items-center gap-1.5 sm:grid-cols-[1fr_auto_1fr]">
        <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[15px] font-semibold text-[color:var(--foreground)]">{link.left}</span>
        <span className="mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold" style={{ background: kind.bg, color: kind.color }}>
          <span aria-hidden>{kind.icon}</span>{link.joiner}<span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">{kind.name}</span>
        </span>
        <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[15px] font-semibold text-[color:var(--foreground)]">{link.right}</span>
      </div>;
    })}
  </div>;
}

/* ---------- Prepositions of place: seven small scenes ---------- */

function Box({ bx, by, open }: { bx: number; by: number; open?: boolean }) {
  return <g>
    <rect x={bx} y={by} width="56" height="44" rx="4" fill="color-mix(in srgb, #f79308 35%, var(--surface))" stroke="color-mix(in srgb, #b45309 78%, var(--foreground))" strokeWidth="2.5" />
    {open && <path d={`M${bx} ${by} l-10 -12 M${bx + 56} ${by} l10 -12`} stroke="color-mix(in srgb, #b45309 78%, var(--foreground))" strokeWidth="2.5" />}
  </g>;
}
function Ball({ cx, cy, faded }: { cx: number; cy: number; faded?: boolean }) {
  return <g opacity={faded ? 0.45 : 1}><circle cx={cx} cy={cy} r="11" fill={ACCENT} /><circle cx={cx - 4} cy={cy - 4} r="3" fill="var(--surface)" opacity=".6" /></g>;
}

function Place() {
  const scenes = ["in", "on", "under", "next to", "between", "behind", "in front of"];
  const w = 100;
  return (
    <svg viewBox="0 0 700 170" className="h-auto w-full" aria-hidden>
      {scenes.map((label, i) => {
        const ox = i * w + 22;
        const floor = 128;
        return <g key={label}>
          <line x1={ox - 10} y1={floor} x2={ox + 76} y2={floor} stroke="color-mix(in srgb, var(--accent) 23%, var(--surface))" strokeWidth="2" />
          {label === "in" && <><Box bx={ox} by={floor - 44} open /><Ball cx={ox + 28} cy={floor - 20} /></>}
          {label === "on" && <><Box bx={ox} by={floor - 44} /><Ball cx={ox + 28} cy={floor - 55} /></>}
          {label === "under" && <><rect x={ox - 4} y={floor - 56} width="64" height="7" rx="3" fill="color-mix(in srgb, #b45309 78%, var(--foreground))" /><rect x={ox} y={floor - 50} width="5" height="50" fill="color-mix(in srgb, #b45309 78%, var(--foreground))" /><rect x={ox + 51} y={floor - 50} width="5" height="50" fill="color-mix(in srgb, #b45309 78%, var(--foreground))" /><Ball cx={ox + 28} cy={floor - 11} /></>}
          {label === "next to" && <><Box bx={ox - 6} by={floor - 44} /><Ball cx={ox + 64} cy={floor - 11} /></>}
          {label === "between" && <><rect x={ox - 8} y={floor - 34} width="26" height="34" rx="3" fill="color-mix(in srgb, #f79308 35%, var(--surface))" stroke="color-mix(in srgb, #b45309 78%, var(--foreground))" strokeWidth="2.5" /><rect x={ox + 46} y={floor - 34} width="26" height="34" rx="3" fill="color-mix(in srgb, #f79308 35%, var(--surface))" stroke="color-mix(in srgb, #b45309 78%, var(--foreground))" strokeWidth="2.5" /><Ball cx={ox + 32} cy={floor - 11} /></>}
          {label === "behind" && <><Ball cx={ox + 40} cy={floor - 50} faded /><Box bx={ox} by={floor - 44} /></>}
          {label === "in front of" && <><Box bx={ox} by={floor - 50} /><Ball cx={ox + 22} cy={floor - 11} /></>}
          <text x={ox + 28} y="158" {...text} fontSize={14} fill={ACCENT} textAnchor="middle">{label}</text>
        </g>;
      })}
    </svg>
  );
}

/* ---------- at / on / in for time: nested boxes from small to big ---------- */

function Calendar() {
  return (
    <svg viewBox={`0 0 ${W} 220`} className="h-auto w-full" aria-hidden>
      <rect x="20" y="14" width="600" height="192" rx="22" fill="color-mix(in srgb, var(--accent) 7%, var(--surface))" stroke={ACCENT} strokeWidth="2.5" />
      <text x="40" y="44" {...text} fontSize={20} fill={ACCENT}>in</text>
      <text x="76" y="44" {...text} fontWeight={600} fill="color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))">months · years · seasons · the morning</text>
      <text x="40" y="194" {...text} fontWeight={600} fill="var(--accent-strong)" fontSize={12}>📅 in June · in 2025 · in summer · in the evening</text>
      <rect x="60" y="58" width="520" height="114" rx="18" fill="color-mix(in srgb, #ffcd00 16%, var(--surface))" stroke="color-mix(in srgb, #f59e0b 78%, var(--foreground))" strokeWidth="2.5" />
      <text x="80" y="86" {...text} fontSize={20} fill="color-mix(in srgb, #b45309 78%, var(--foreground))">on</text>
      <text x="118" y="86" {...text} fontWeight={600} fill="color-mix(in srgb, #78350f 78%, var(--foreground))">days · dates</text>
      <text x="80" y="160" {...text} fontWeight={600} fill="color-mix(in srgb, #92400e 78%, var(--foreground))" fontSize={12}>🗓️ on Monday · on 5 May · on my birthday</text>
      <rect x="300" y="72" width="260" height="66" rx="14" fill="var(--surface)" stroke={INK} strokeWidth="2.5" />
      <text x="318" y="100" {...text} fontSize={20}>at</text>
      <text x="352" y="100" {...text} fontWeight={600}>clock times</text>
      <text x="318" y="126" {...text} fontWeight={600} fill="color-mix(in srgb, var(--accent-strong) 35%, var(--foreground))" fontSize={12}>⏰ at 6:00 · at night · at noon</text>
    </svg>
  );
}
