import fs from "node:fs";
/**
 * Layout for the Netfener books that have no generator of their own (scripts/build-legacy-books.mts).
 * Turns one extracted PDF page (shapes + text lines with spans) into an HTML fragment that reflows:
 * filled shapes become boxes, lines become atoms, and a recursive XY-cut arranges them into
 * stacks (top to bottom) and rows (side by side, widths kept from the original).
 */
export type Span = { t: string; f: string; s: number; c: string | null; bold: number; it: number; x0: number; x1: number; ls?: number };
export type Line = { b: number[]; spans: Span[] };
export type Shape = { k: "f" | "s" | "i"; b: number[]; c: string | null; a: number };
export type SrcPage = { n: number; w: number; h: number; shapes: Shape[]; blocks: { b: number[]; lines: Line[] }[] };

type Box = { kind: "box"; b: number[]; fill: string | null; border: string | null; kids: Item[]; parent?: Box; chip?: boolean; band?: boolean };
type Atom = { kind: "atom"; b: number[]; spans: Span[]; size: number };
type Item = Box | Atom;

/* ---------- colour ---------- */
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const lum = (h: string) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a: string, b: string, t: number) => { const A = rgb(a), B = rgb(b); return toHex(A.map((v, i) => v * t + B[i] * (1 - t))); };
const sat = (h: string) => { const c = rgb(h); return (Math.max(...c) - Math.min(...c)) / 255; };
export const INK = "#0f172a";
/** Darkens `fg` (keeping its hue) until it reads on `bg` at `min` contrast. */
function readable(fg: string, bg: string, min = 4.6) {
  if (sat(fg) < 0.18 && lum(bg) > 0.5 && lum(fg) > 0.35) return INK; // light grey on light → ink
  let c = fg;
  for (let i = 0; i < 20 && contrast(c, bg) < min; i++) c = mix(c, "#000000", 0.86);
  return c;
}

/* ---------- type ---------- */
export const fontSize = (s: number) => (s <= 13 ? 4.2 + 0.88 * s : s <= 24 ? 15.6 + 0.6 * (s - 13) : s * 0.95);
const weight = (sp: Span, size: number) => (sp.bold ? (size >= 14 ? 700 : 600) : 400);

const area = (b: number[]) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
const contains = (o: number[], i: number[], tol = 1.5) => i[0] >= o[0] - tol && i[1] >= o[1] - tol && i[2] <= o[2] + tol && i[3] <= o[3] + tol;
const centerIn = (o: number[], i: number[]) => { const cx = (i[0] + i[2]) / 2, cy = (i[1] + i[3]) / 2; return cx >= o[0] && cx <= o[2] && cy >= o[1] && cy <= o[3]; };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type PageModel = { bg: string; special: boolean; header: Item[]; headerBand: Box | null; body: Box; footerText: string[]; bandLogo: boolean };

export const norm = (t: string) => t.replace(/\d+/g, "#").replace(/\s+/g, " ").trim();
export function model(p: SrcPage, opts: { topZone: number; footZone: number; running: Set<string> }): PageModel {
  const W = p.w, H = p.h;
  // page background = the last near-full-page fill
  let bg = "#ffffff";
  const rest: Shape[] = [];
  for (const s of p.shapes) {
    if (s.k === "f" && s.c && area(s.b) > 0.9 * W * H) bg = s.c; else rest.push(s);
  }
  let special = lum(bg) < 0.3;
  if (!special) bg = "#ffffff"; // the series prints on white paper

  // atoms: split lines at wide gaps
  const atoms: Atom[] = [];
  for (const bl of p.blocks) for (const ln of bl.lines) {
    let cur: Span[] = [];
    const push = () => {
      const sp = cur.filter((x) => x.t.length);
      if (!sp.length || !sp.some((x) => x.t.trim() || /\u00a0{3,}/.test(x.t))) { cur = []; return; }
      const size = Math.max(...sp.map((x) => x.s));
      atoms.push({ kind: "atom", b: [Math.min(...sp.map((x) => x.x0)), ln.b[1], Math.max(...sp.map((x) => x.x1)), ln.b[3]], spans: sp, size });
      cur = [];
    };
    let prevRaw = "";
    for (const sp of ln.spans) {
      const prev = cur[cur.length - 1];
      const blank = /\u00a0{3,}/;
      if (prev && sp.x0 - prev.x1 > Math.max(9, 1.5 * sp.s) && !blank.test(sp.t) && !blank.test(prevRaw)) push();
      prevRaw = sp.t;
      cur.push({ ...sp, t: sp.t.replace(/\u00a0{3,}/g, (m) => "_".repeat(Math.max(5, Math.round(m.length * 0.8)))) });
    }
    push();
  }
  // same-baseline pieces that sit close together are one atom
  atoms.sort((a, b) => a.b[1] - b.b[1] || a.b[0] - b.b[0]);
  for (let i = 0; i < atoms.length; i++) {
    for (;;) {
      const a = atoms[i];
      let best = -1, bestGap = 1e9;
      for (let j = 0; j < atoms.length; j++) {
        if (j === i) continue;
        const c = atoms[j];
        const ov = Math.min(a.b[3], c.b[3]) - Math.max(a.b[1], c.b[1]);
        if (ov < 0.55 * Math.min(a.b[3] - a.b[1], c.b[3] - c.b[1])) continue;
        const gap = c.b[0] - a.b[2];
        if (gap > -1 && gap < Math.max(8, 1.35 * Math.min(a.size, c.size)) && gap < bestGap) { best = j; bestGap = gap; }
      }
      if (best < 0) break;
      const c = atoms[best];
      const sp = c.spans.map((x) => ({ ...x }));
      if (!/\s$/.test(a.spans[a.spans.length - 1].t) && !/^\s/.test(sp[0].t) && bestGap > 0.15 * c.size) sp[0].t = " " + sp[0].t;
      a.spans.push(...sp); a.b = [a.b[0], Math.min(a.b[1], c.b[1]), c.b[2], Math.max(a.b[3], c.b[3])]; a.size = Math.max(a.size, c.size);
      atoms.splice(best, 1); if (best < i) i--;
    }
  }
  // letter-spaced labels arrive one glyph per piece: rebuild the words from the gaps
  for (const a of atoms) {
    const vis = a.spans.filter((x) => x.t.trim());
    if (vis.length < 4 || vis.filter((x) => x.t.trim().length === 1).length < 0.8 * vis.length) continue;
    const gaps = vis.slice(1).map((x, i) => x.x0 - vis[i].x1).sort((p, q) => p - q);
    const med = gaps[Math.floor(gaps.length / 2)];
    let t = "";
    vis.forEach((x, i) => { if (i && x.x0 - vis[i - 1].x1 > med * 1.7 + 0.6) t += " "; t += x.t.trim(); });
    a.spans = [{ ...vis[0], t, ls: 1, x1: vis[vis.length - 1].x1 }];
  }
  // boxes from fills (+ matching strokes as borders)
  let boxes: Box[] = [];
  for (const s of rest) {
    if (s.k !== "f" || !s.c || s.a < 0.5) continue;
    const w = s.b[2] - s.b[0], h = s.b[3] - s.b[1];
    if (w < 5 || h < 5) continue;
    const dup = boxes.find((b) => Math.abs(b.b[0] - s.b[0]) < 1.5 && Math.abs(b.b[1] - s.b[1]) < 1.5 && Math.abs(b.b[2] - s.b[2]) < 1.5 && Math.abs(b.b[3] - s.b[3]) < 1.5);
    if (dup) { dup.fill = s.c; continue; }
    boxes.push({ kind: "box", b: s.b, fill: s.c, border: null, kids: [] });
  }
  for (const s of rest) {
    if (s.k !== "s" || !s.c || area(s.b) < 800) continue;
    const w = s.b[2] - s.b[0], h = s.b[3] - s.b[1];
    if (w < 8 || h < 8) continue;
    const near = boxes.find((b) => Math.abs(b.b[0] - s.b[0]) < 8.5 && Math.abs(b.b[1] - s.b[1]) < 8.5 && Math.abs(b.b[2] - s.b[2]) < 8.5 && Math.abs(b.b[3] - s.b[3]) < 8.5 && !b.border);
    if (near) near.border = s.c; else boxes.push({ kind: "box", b: s.b, fill: null, border: s.c, kids: [] });
  }
  // keep boxes that hold text, or are big enough to be a writing space
  const holds = (b: Box) => atoms.some((a) => centerIn(b.b, a.b));
  boxes = boxes.filter((b) => holds(b) || area(b.b) > 6000);
  // drop a box that exactly equals the page background and holds nothing special (pure spacer)
  boxes.sort((a, b) => area(b.b) - area(a.b));

  // header band: full-width dark box at the top
  const band = boxes.find((b) => b.b[1] < 6 && b.b[2] - b.b[0] > 0.9 * W && b.b[3] - b.b[1] < 140 && b.fill && lum(b.fill) < 0.2) || null;
  if (band) { band.band = true; boxes = boxes.filter((b) => b === band || !contains(band.b, b.b)); }

  const header: Item[] = [], footerText: string[] = [];
  const bodyAtoms: Atom[] = [];
  for (const a of atoms) {
    if (band && centerIn(band.b, a.b)) { band.kids.push(a); continue; }
    const t = norm(a.spans.map((s) => s.t).join(""));
    if (a.b[1] > H - opts.footZone && (opts.running.has("B" + t) || /^#$/.test(t))) { footerText.push(t); continue; }
    if (!band && a.b[3] < opts.topZone && opts.running.has("T" + t)) { header.push(a); continue; }
    bodyAtoms.push(a);
  }
  // any accent strip right under the band is decoration
  const bodyBoxes = boxes.filter((b) => b !== band && !(band && b.b[1] < band.b[3] + 6 && b.b[3] - b.b[1] < 8) && b.b[1] > (band ? band.b[3] - 2 : 0) && b.b[1] < H - 20);

  // nesting: each box into the smallest box containing it
  const body: Box = { kind: "box", b: [0, 0, W, H], fill: null, border: null, kids: [] };
  const sorted = [...bodyBoxes].sort((a, b) => area(a.b) - area(b.b));
  const parentOf = (b: number[], self?: Box) => {
    let best: Box = body;
    for (const c of sorted) if (c !== self && area(c.b) > area(b) + 1 && contains(c.b, b) && area(c.b) < area(best.b === body.b ? [0, 0, 1e5, 1e5] : best.b)) best = c;
    return best;
  };
  for (const b of bodyBoxes) { const par = parentOf(b.b, b); b.parent = par; par.kids.push(b); }
  for (const a of bodyAtoms) {
    let best: Box = body;
    for (const c of sorted) if (centerIn(c.b, a.b) && (best === body || area(c.b) < area(best.b))) best = c;
    best.kids.push(a);
  }
  // a box whose only content is one short atom and that is small = chip (keeps its colours)
  for (const b of bodyBoxes) if (b.kids.length === 1 && b.kids[0].kind === "atom" && b.fill && (lum(b.fill) < 0.35 || sat(b.fill) > 0.35) && (b.b[3] - b.b[1]) < 30 && (b.kids[0] as Atom).spans.map((x) => x.t).join("").length < 40) b.chip = true;
  // a dark page full of text is rebuilt on light paper; a dark page with little text (divider) stays as it is
  if (special && bodyAtoms.reduce((n, a) => n + a.spans.map((x) => x.t).join("").split(/\s+/).filter(Boolean).length, 0) >= 60) { special = false; bg = "#ffffff"; }
  if (band) band.kids.sort((a, b) => a.b[1] - b.b[1]);
  const textX = band && band.kids.length ? Math.min(...band.kids.map((k) => k.b[0])) : 0;
  const bandLogo = !!band && rest.filter((s) => s.b[1] >= band.b[1] && s.b[3] <= band.b[3] && s.b[2] <= textX + 1 && s.b[2] - s.b[0] < 80).length >= 3;
  return { bg, special, header, headerBand: band, body, footerText, bandLogo };
}

/* ---------- XY cut ---------- */
type Node = { t: "stack"; kids: Node[]; b: number[] } | { t: "row"; cols: { node: Node; b: number[] }[]; b: number[] } | { t: "item"; it: Item; b: number[] } | { t: "para"; atoms: Atom[]; b: number[]; hang?: number };
const bbox = (xs: { b: number[] }[]) => [Math.min(...xs.map((x) => x.b[0])), Math.min(...xs.map((x) => x.b[1])), Math.max(...xs.map((x) => x.b[2])), Math.max(...xs.map((x) => x.b[3]))];
function split(items: Item[], axis: 0 | 1, tol: number) {
  const s = [...items].sort((a, b) => a.b[axis] - b.b[axis]);
  const groups: Item[][] = []; let end = -1e9, maxGap = 0;
  for (const it of s) {
    if (groups.length && it.b[axis] < end - tol) groups[groups.length - 1].push(it);
    else { if (groups.length) maxGap = Math.max(maxGap, it.b[axis] - end); groups.push([it]); }
    end = Math.max(end, it.b[axis + 2]);
  }
  return { groups, maxGap };
}
function cut(items: Item[]): Node {
  if (items.length === 1) return { t: "item", it: items[0], b: items[0].b };
  // empty panels behind other content are decoration: they would block every cut
  const ovl = (a: Item, c: Item) => Math.min(a.b[2], c.b[2]) > Math.max(a.b[0], c.b[0]) + 2 && Math.min(a.b[3], c.b[3]) > Math.max(a.b[1], c.b[1]) + 2;
  const kept = items.filter((it) => !(it.kind === "box" && !it.kids.length && items.some((o) => o !== it && ovl(it, o))));
  if (kept.length !== items.length) return cut(kept.length ? kept : items.slice(0, 1));
  // pieces of one visual line (different glyph heights) form one inline row, left to right
  const ys = bbox(items), hMax = Math.max(...items.map((i) => i.b[3] - i.b[1]));
  if (items.every((i) => i.kind === "atom" || (i as Box).chip) && ys[3] - ys[1] <= 1.6 * hMax && items.length <= 14) {
    const s = [...items].sort((a, b) => a.b[0] - b.b[0]);
    if (s.every((x, i) => i === 0 || x.b[0] >= s[i - 1].b[2] - 2)) return { t: "row", cols: s.map((it) => ({ node: { t: "item", it, b: it.b } as Node, b: it.b })), b: ys };
  }
  const h = split(items, 1, 2.5), v = split(items, 0, 6);
  const W0 = bbox(items)[2] - bbox(items)[0];
  const tableLike = v.groups.length >= 2 && h.groups.length >= 3 && v.groups.some((g) => (bbox(g)[2] - bbox(g)[0]) < 0.25 * W0 && g.length >= 3) &&
    v.groups[0].filter((a) => v.groups.slice(1).some((g) => g.some((c) => Math.min(a.b[3], c.b[3]) - Math.max(a.b[1], c.b[1]) > 0.5 * Math.min(a.b[3] - a.b[1], c.b[3] - c.b[1])))).length >= 0.7 * v.groups[0].length;
  if (!tableLike && v.groups.length > 1 && v.maxGap >= 7 && (h.groups.length === 1 || v.maxGap >= h.maxGap * 1.4)) {
    return { t: "row", cols: v.groups.map((g) => ({ node: cut(g), b: bbox(g) })), b: bbox(items) };
  }
  if (h.groups.length > 1) return { t: "stack", kids: h.groups.map(cut), b: bbox(items) };
  if (v.groups.length > 1) return { t: "row", cols: v.groups.map((g) => ({ node: cut(g), b: bbox(g) })), b: bbox(items) };
  const s = [...items].sort((a, b) => a.b[1] - b.b[1] || a.b[0] - b.b[0]);
  return { t: "stack", kids: s.map((it) => ({ t: "item", it, b: it.b }) as Node), b: bbox(items) };
}
/** Flattens nested stacks and merges consecutive wrapped lines into paragraphs. */
function paras(n: Node, cx1: number): Node {
  if (n.t === "row") return { ...n, cols: n.cols.map((c) => ({ ...c, node: paras(c.node, c.b[2]) })) };
  if (n.t !== "stack") return n;
  const flat: Node[] = [];
  for (const k of n.kids) { const p = paras(k, cx1); if (p.t === "stack") flat.push(...p.kids); else flat.push(p); }
  const out: Node[] = [];
  const style = (a: Atom) => `${Math.round(a.size * 2)}|${a.spans[0].bold}|${a.spans[0].c}`;
  const marker = /^\s*(\(?\d{1,3}[.)]|\d{2}\s|[A-E]\)|[•▪–—-]\s|\d{1,2}\s*\||[A-Z]{2,}\s*:|[A-ZÇĞİÖŞÜ]{4,}\s|→)/;
  for (const k of flat) {
    const last = out[out.length - 1];
    // a wrapped line under a [label | text] row belongs to the row's text column
    if (last && last.t === "row" && k.t === "item" && k.it.kind === "atom") {
      const col = last.cols[last.cols.length - 1];
      const tail = col.node.t === "para" ? col.node.atoms[col.node.atoms.length - 1] : col.node.t === "item" && col.node.it.kind === "atom" ? col.node.it : null;
      const a = k.it;
      if (tail && last.cols.length >= 2 && Math.abs(a.b[0] - (col.node.t === "para" ? col.node.atoms[0].b[0] : tail.b[0])) < 3 && a.b[1] - tail.b[3] < 0.85 * a.size && Math.abs(a.size - tail.size) < 0.6) {
        col.node = col.node.t === "para" ? { ...col.node, atoms: [...col.node.atoms, a], b: bbox([...col.node.atoms, a]) } : { t: "para", atoms: [tail, a], b: bbox([tail, a]) };
        col.b = bbox([col, a]); last.b = bbox([last, a]);
        continue;
      }
    }
    const a = k.t === "item" && k.it.kind === "atom" ? k.it : null;
    const prevAtom = last && (last.t === "para" ? last.atoms[last.atoms.length - 1] : last.t === "item" && last.it.kind === "atom" ? last.it : null);
    if (a && prevAtom) {
      const first = last.t === "para" ? last.atoms[0] : prevAtom;
      const gap = a.b[1] - prevAtom.b[3];
      const txt = a.spans.map((s) => s.t).join("");
      const firstWord = (txt.trim().split(/\s+/)[0] || "").length;
      const right = n.b[2];
      const boxW = cx1 - first.b[0];
      const wrapped = prevAtom.b[2] + (firstWord + 1) * 0.5 * a.size > right - 2 && !(boxW > 40 && prevAtom.b[2] < first.b[0] + 0.62 * boxW);
      const firstTxt = first.spans.map((s) => s.t).join("");
      const hang = a.b[0] - first.b[0];
      const curHang = last.t === "para" ? last.hang || 0 : 0;
      const hangOk = hang > 3 && hang < 45 && marker.test(firstTxt) && (last.t !== "para" || Math.abs(curHang - hang) < 3 || last.atoms.length === 1);
      if ((Math.abs(hang) < 3 || hangOk) && gap < 0.85 * a.size && gap > -2 && Math.abs(a.size - prevAtom.size) < 0.6 && wrapped && !marker.test(txt) && style(a).split("|")[0] === style(prevAtom).split("|")[0]) {
        if (last.t === "para") { last.atoms.push(a); last.b = bbox(last.atoms); if (hangOk) last.hang = hang; }
        else out[out.length - 1] = { t: "para", atoms: [prevAtom, a], b: bbox([prevAtom, a]), hang: hangOk ? hang : 0 };
        continue;
      }
    }
    out.push(k);
  }
  return { ...n, kids: out };
}

/* ---------- HTML ---------- */
type Ctx = { bg: string; dark: boolean; chipInk?: string };
function spanHtml(sp: Span, ctx: Ctx, onBand: boolean) {
  const size = fontSize(sp.s);
  let c = sp.c || INK;
  if (onBand) c = lum(c) > 0.45 ? (sat(c) > 0.25 ? "#fde047" : "#ffffff") : "#ffffff";
  else if (ctx.chipInk) c = ctx.chipInk;
  else c = readable(lum(c) > 0.6 && sat(c) < 0.25 ? INK : c, ctx.bg);
  const st = [`font-size:${size.toFixed(1)}pt`, `font-weight:${weight(sp, size)}`, `color:${c}`];
  if (sp.it) st.push("font-style:italic");
  if (sp.ls) st.push("letter-spacing:.12em");
  return `<span style="${st.join(";")}">${esc(sp.t)}</span>`;
}
function atomsHtml(atoms: Atom[], ctx: Ctx, align: string, onBand = false) {
  const lh = atoms[0].size >= 16 ? 1.15 : 1.42;
  const inner = atoms.map((a, i) => {
    const spans = a.spans.map((s) => ({ ...s }));
    if (i > 0) spans[0].t = spans[0].t.replace(/^\s*/, " ");
    return spans.map((s) => spanHtml(s, ctx, onBand)).join("");
  }).join("");
  const single = atoms.length === 1 && !/\s/.test(atoms[0].spans.map((x) => x.t).join("").trim());
  return `<p class="a${single ? " one" : ""}" style="line-height:${lh};${align}">${inner}</p>`;
}
function alignOf(b: number[], cb: number[], lines = 1) {
  const w = cb[2] - cb[0], l = b[0] - cb[0], r = cb[2] - b[2];
  if (lines === 1 && w > 60 && l > Math.max(12, 0.12 * w) && r > 0.12 * w && Math.abs(l - r) < Math.max(6, 0.06 * w)) return "text-align:center;";
  if (w > 60 && l > 0.4 * w && r < 10) return "text-align:right;";
  return "";
}
function centredPara(atoms: Atom[], cb: number[]) {
  const w = cb[2] - cb[0];
  const off = atoms.map((a) => [a.b[0] - cb[0], cb[2] - a.b[2]]);
  const widths = atoms.map((a) => a.b[2] - a.b[0]);
  return off.every(([l, r]) => Math.abs(l - r) < Math.max(5, 0.05 * w)) && Math.max(...widths) - Math.min(...widths) > 20 && off.some(([l]) => l > 0.1 * w);
}
function boxStyle(b: Box, ctx: Ctx): { css: string; ctx: Ctx } {
  let fill = b.fill, border = b.border;
  if (b.chip && fill) { const f2 = mix(fill, "#ffffff", 0.16); return { css: `background:${f2};box-shadow:inset 0 0 0 .8pt ${mix(fill, "#ffffff", 0.45)};`, ctx: { bg: f2, dark: false, chipInk: readable(mix(fill, "#000000", 0.8), f2, 5.5) } }; }
  if (fill && lum(fill) < 0.3) { border = mix(fill, "#ffffff", 0.32); fill = mix(fill, "#ffffff", 0.1); }
  if (fill && lum(fill) > 0.8 && !border) border = lum(fill) > 0.93 ? "#dfe3ea" : mix(fill, "#000000", 0.9); // light cards keep an edge on white paper
  const css = `background:${fill || "transparent"};${border ? `box-shadow:inset 0 0 0 1pt ${border};` : ""}`;
  return { css, ctx: { bg: fill || ctx.bg, dark: false } };
}
function nodeHtml(n: Node, cb: number[], ctx: Ctx, gapBefore = 0): string {
  const mt = gapBefore > 0.5 ? `margin-top:${Math.min(22, gapBefore * 0.95).toFixed(1)}pt;` : "";
  const ind = (b: number[]) => { const d = b[0] - cb[0], w = cb[2] - cb[0]; return d > 6 && w > 0 && d < 0.6 * w ? `margin-left:${((d / w) * 100).toFixed(2)}%;` : ""; };
  if (n.t === "para") { const h = n.hang ? `padding-left:${(n.hang * 1.25).toFixed(1)}pt;text-indent:-${(n.hang * 1.25).toFixed(1)}pt;` : ""; const c = centredPara(n.atoms, cb); return atomsHtml(n.atoms, ctx, c ? "text-align:center;" : "").replace('style="', `style="${mt}${h}${c ? "" : ind(n.b)}`); }
  if (n.t === "item") {
    if (n.it.kind === "atom") { const al = alignOf(n.b, cb); return atomsHtml([n.it], ctx, al).replace('style="', `style="${mt}${al ? "" : ind(n.b)}`); }
    return boxHtml(n.it, ctx, mt, cb);
  }
  if (n.t === "stack") {
    let prev = n.kids.length ? n.kids[0].b[1] : 0;
    const inner = n.kids.map((k, i) => { const g = i ? k.b[1] - prev : 0; prev = Math.max(prev, k.b[3]); return nodeHtml(k, cb, ctx, g); }).join("");
    return `<div class="st" style="${mt}">${inner}</div>`;
  }
  // row: column widths from the original x positions, relative to the container
  const W = cb[2] - cb[0];
  const single = (nd: Node) => (nd.t === "item" && (nd.it.kind === "atom" || (nd.it as Box).chip)) ;
  if (n.cols.every((c) => single(c.node))) {
    const starts0 = n.cols.map((c) => c.b[0]);
    const lead = n.cols[0].b[0] - cb[0] > 6 ? ((n.cols[0].b[0] - cb[0]) / W) * 100 : 0;
    const cols = n.cols.map((c, i) => {
      const x1 = i + 1 < n.cols.length ? starts0[i + 1] : c.b[2];
      const minPct = ((x1 - c.b[0]) / W) * 100 * 0.98;
      const short = c.node.t === "item" && c.node.it.kind === "atom" && c.node.it.spans.map((x) => x.t).join("").trim().length <= 22;
      return `<div class="col il${short ? " nw" : ""}" style="flex:${i + 1 < n.cols.length ? 0 : 1} 1 ${Math.min(minPct, 96).toFixed(2)}%;padding-right:8pt">${nodeHtml(c.node, [c.b[0], c.b[1], x1, c.b[3]], ctx)}</div>`;
    });
    return `<div class="row ilrow" style="${mt}${lead ? `padding-left:${lead.toFixed(2)}%;` : ""}">${cols.join("")}</div>`;
  }
  const starts = n.cols.map((c) => c.b[0]);
  const cols = n.cols.map((c, i) => {
    const x0 = i === 0 ? Math.max(cb[0], c.b[0]) : starts[i];
    const x1 = i + 1 < n.cols.length ? starts[i + 1] : Math.max(c.b[2], cb[2]);
    const lead = i === 0 && c.b[0] - cb[0] > 14 ? ((c.b[0] - cb[0]) / W) * 100 : 0;
    const pad = i + 1 < n.cols.length ? Math.min(14, Math.max(4, starts[i + 1] - c.b[2])) : 0;
    const pct = ((x1 - x0) / W) * 100;
    return `<div class="col" style="flex:1 1 ${pct.toFixed(2)}%;${lead ? `margin-left:${lead.toFixed(2)}%;flex-basis:${(pct - lead).toFixed(2)}%;` : ""}padding-right:${pad.toFixed(1)}pt">${nodeHtml(c.node, [c.b[0], c.b[1], x1 - pad, c.b[3]], ctx)}</div>`;
  });
  return `<div class="row" style="${mt}">${cols.join("")}</div>`;
}
function boxHtml(b: Box, ctx: Ctx, mt: string, cb: number[]): string {
  const { css, ctx: inner } = boxStyle(b, ctx);
  const kids = b.kids;
  const pad = kids.length ? [Math.min(...kids.map((k) => k.b[1])) - b.b[1], b.b[2] - Math.max(...kids.map((k) => k.b[2])), b.b[3] - Math.max(...kids.map((k) => k.b[3])), Math.min(...kids.map((k) => k.b[0])) - b.b[0]] : [4, 4, 4, 4];
  const p = pad.map((v, i) => Math.max(b.chip ? 1.5 : 3, Math.min(i % 2 ? 14 : 12, v)));
  const content = kids.length ? [Math.min(...kids.map((k) => k.b[0])), b.b[1], Math.max(...kids.map((k) => k.b[2]), b.b[2] - p[1]), b.b[3]] : b.b;
  const body = kids.length ? nodeHtml(paras(cut(kids), b.b[2]), content, inner) : "";
  const minH = kids.length ? "" : `min-height:${((b.b[3] - b.b[1]) * 0.9).toFixed(0)}pt;`;
  const w = b.b[2] - b.b[0], cw = cb[2] - cb[0];
  const narrow = "";
  const ml = !b.chip && b.b[0] - cb[0] > 14 && w < cw * 0.92 ? `margin-left:${(((b.b[0] - cb[0]) / cw) * 100).toFixed(1)}%;` : "";
  const wid = !b.chip && w < cw * 0.92 ? `width:${((w / cw) * 100).toFixed(1)}%;` : "";
  return `<div class="bx${b.chip ? " chip" : ""}" style="${mt}${css}${narrow}${ml}${wid}${minH}padding:${p.map((v) => v.toFixed(1) + "pt").join(" ")}">${body}</div>`;
}

/** Page numbers in the text ("SAYFA 07–08", a contents column) are remapped after pagination. */
function bodyRefs(h: string, toc: boolean) {
  h = h.replace(/(SAYFA|Sayfa|sayfa|s\.)(\s*)(\d{1,3})(\s*[–-]\s*)?(\d{1,3})?/g, (m, w, sp, a, dash, b) => Number(a) <= 3 ? m :
    `${w}${sp}<span class="ref" data-old="${a}" data-pad="${a.length}">${a}</span>${b ? `${dash}<span class="ref" data-old="${b}" data-end="1" data-pad="${b.length}">${b}</span>` : dash || ""}`);
  if (toc) h = h.replace(/(<span style="[^"]*">)(\d{1,3})(<\/span><\/p>)/g, (_m, o, n, c) => `${o}<span class="ref" data-old="${Number(n)}" data-pad="${n.length}">${n}</span>${c}`);
  return h;
}
export function bodyHtml(m: PageModel): string {
  const root = m.body;
  if (!root.kids.length) return "";
  const n = paras(cut(root.kids), root.b[2]);
  const ctx: Ctx = { bg: m.bg, dark: false };
  // top-level stack children become the page's flow items; a numbered item keeps its options/notes with it
  const raw = n.t === "stack" ? n.kids : [n];
  const text = (nd: Node) => nd.t === "para" ? nd.atoms[0].spans.map((x) => x.t).join("") : nd.t === "item" && nd.it.kind === "atom" ? nd.it.spans.map((x) => x.t).join("") : "";
  const numbered = (nd: Node) => /^\s*\d{1,3}[.)]\s/.test(text(nd));
  const follower = (nd: Node) => (nd.t === "para" || (nd.t === "item" && nd.it.kind === "atom") || (nd.t === "row" && /^\s*[A-E]\)/.test(nd.cols.map((c) => c.node).map(text).join(""))));
  const nodes: Node[] = [];
  for (let i = 0; i < raw.length; i++) {
    if (!numbered(raw[i])) { nodes.push(raw[i]); continue; }
    const grp = [raw[i]];
    while (i + 1 < raw.length && grp.length < 12 && !numbered(raw[i + 1]) && follower(raw[i + 1]) && raw[i + 1].b[1] - grp[grp.length - 1].b[3] < 16) grp.push(raw[++i]);
    nodes.push(grp.length > 1 ? { t: "stack", kids: grp, b: bbox(grp) } : raw[i]);
  }
  let prev = nodes[0].b[1];
  const cb = [Math.min(...root.kids.map((k) => k.b[0])), 0, Math.max(...root.kids.map((k) => k.b[2])), 0];
  const toc = root.kids.some((k) => k.kind === "atom" && /İÇİNDEKİLER|İçindekiler|CONTENTS/.test(k.spans.map((x) => x.t).join(""))) || /İÇİNDEKİLER|İçindekiler/.test(JSON.stringify(m.headerBand?.kids.map((k) => (k as Atom).spans?.map((x) => x.t)) || ""));
  return bodyRefs(nodes.map((k, i) => { const g = i ? k.b[1] - prev : 0; prev = Math.max(prev, k.b[3]); return nodeHtml(k, cb, ctx, g); }).join(""), toc);
}
/** Words of body text: display pages (title, section dividers) with little text keep their original look. */
export const bodyWords = (m: PageModel) => { let n = 0; const walk = (b: Box) => { for (const k of b.kids) { if (k.kind === "atom") n += k.spans.map((x) => x.t).join("").split(/\s+/).filter(Boolean).length; else walk(k); } }; walk(m.body); return n; };

export function headerHtml(m: PageModel, W: number): string {
  if (m.headerBand) {
    const b = m.headerBand;
    const n = paras(cut(b.kids.filter((k): k is Atom => k.kind === "atom")), b.b[2]);
    const ctx: Ctx = { bg: b.fill!, dark: true };
    const render = (nd: Node, cb: number[]): string => {
      if (nd.t === "para") return atomsHtml(nd.atoms, ctx, alignOf(nd.b, cb), true);
      if (nd.t === "item" && nd.it.kind === "atom") return atomsHtml([nd.it], ctx, alignOf(nd.b, cb), true);
      if (nd.t === "stack") return `<div class="st">${nd.kids.map((k) => render(k, cb)).join("")}</div>`;
      if (nd.t === "row") return `<div class="row band-row">${nd.cols.map((c) => `<div class="col">${render(c.node, c.b)}</div>`).join("")}</div>`;
      return "";
    };
    const inner = b.kids.length ? render(n, [b.b[0], 0, b.b[2], 0]) : "";
    return pageRefs(`<div class="band" style="background:${b.fill}">${m.bandLogo ? `<div class="band-wrap">${LOGO}${inner}</div>` : inner}</div>`);
  }
  if (!m.header.length) return "";
  const hs = [...(m.header as Atom[])].sort((a, b) => a.b[0] - b.b[0]);
  const mid = W / 2;
  const side = (xs: Atom[]) => xs.map((a) => atomsHtml([a], { bg: m.bg, dark: false }, "")).join("");
  return pageRefs(`<div class="phead"><div>${side(hs.filter((a) => a.b[0] < mid))}</div><div style="text-align:right">${side(hs.filter((a) => a.b[0] >= mid))}</div></div>`);
}

/** "SAYFA 40" in a running header becomes the page's new number. */
const pageRefs = (h: string) => h.replace(/(SAYFA|Sayfa|PAGE|Page)(\s*)(\d{1,3})(?=<|\s|$)/g, '$1$2<span class="pno"></span>');
const LOGO = `<img class="logo" src="data:image/svg+xml;base64,${fs.readFileSync("public/netfener-logo-white.svg").toString("base64")}">`;

/** Texts that repeat near the top ("T") or bottom ("B") of many pages: running headers/footers. */
export function runningTexts(pages: SrcPage[], zone = 80) {
  const count = new Map<string, number>();
  for (const p of pages) {
    const seen = new Set<string>();
    for (const bl of p.blocks) for (const ln of bl.lines) {
      const t = norm(ln.spans.map((s) => s.t).join(""));
      if (!t) continue;
      if (ln.b[3] < zone) seen.add("T" + t);
      if (ln.b[1] > p.h - zone) seen.add("B" + t);
    }
    for (const k of seen) count.set(k, (count.get(k) || 0) + 1);
  }
  const min = Math.max(3, Math.round(pages.length * 0.04));
  return new Set([...count].filter(([, n]) => n >= min).map(([k]) => k));
}

/** Size of the first text on the page body (a big title = a new chapter/word page). */
export const firstSize = (m: PageModel) => { const at: Atom[] = []; const walk = (b: Box) => { for (const k of b.kids) { if (k.kind === "atom") at.push(k); else walk(k); } }; walk(m.body); at.sort((a, b) => a.b[1] - b.b[1]); return at.slice(0, 3).reduce((mx, a) => Math.max(mx, a.size), 0); };
export const headerKey = (m: PageModel) => norm(JSON.stringify([m.headerBand?.kids.map((k) => (k as Atom).spans?.map((x) => x.t).join("")), m.header.map((k) => (k as Atom).spans.map((x) => x.t).join(""))]));
