/**
 * Rebuilds the Netfener books that have no generator of their own, in the series typography:
 * Inter at readable sizes, pale boxes with dark text (no heavy backgrounds), the dark header band
 * with white/yellow text. Each book is laid out again from its page source
 * (content/ebook-sources/<slug>.json.gz, made by scripts/legacy-books/extract.mjs from the
 * original PDF): boxes, tables, chips and text are re-flowed and re-paginated, page numbers in
 * running headers, the contents and "SAYFA n" references follow the new pagination.
 * Display pages with little text (cover, title page, dividers) keep their original vector page,
 * stored in content/ebook-sources/<slug>-kept.pdf.
 *
 * Writes content/ebooks/netfener-<slug>.pdf and public/ebooks/previews/<slug>{.pdf,-2..10.jpg}.
 * Run scripts/build-ebook-covers.mts afterwards to put the series cover (and back cover) on.
 *
 *   npx tsx scripts/build-legacy-books.mts [slug ...]
 *   npx tsx scripts/build-legacy-books.mts <slug> --init-kept   (first run only: store the kept
 *                                                                 original pages from the current PDF)
 */
import fs from "node:fs";
import zlib from "node:zlib";
import * as mupdf from "mupdf";
import { chromium } from "playwright";
import { NETFENER_EBOOKS } from "../lib/netfener-ebooks";
import { model, bodyHtml, headerHtml, runningTexts, bodyWords, firstSize, headerKey, type SrcPage } from "./legacy-books/layout";

/** Book → the source page the 10-page preview leaves out (its contents page, as before); `back`: the last page is a back cover. */
const BOOKS: Record<string, { previewSkip: number; back?: boolean }> = {
  "cumlenin-icini-gor": { previewSkip: 2 },
  "kelimenin-izini-sur": { previewSkip: 5, back: true },
  "paragrafin-isigini-yak": { previewSkip: 5 },
  "paragrafin-isigini-yak-cilt-2": { previewSkip: 5 },
  "yokdil-fen": { previewSkip: 4 },
  "yokdil-saglik": { previewSkip: 3 },
  "yokdil-sosyal": { previewSkip: 4 },
};

const W = 595.3, H = 841.9;
const CSS = `
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { font-family: "Inter", "Liberation Sans", sans-serif; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: ${W}pt; height: ${H}pt; position: relative; overflow: hidden; display: flex; flex-direction: column; page-break-after: always; }
.band { padding: 14pt 34pt 12pt; color: #fff; flex: none; border-bottom: 3pt solid #d4a22b; }
.band .row { display: flex; align-items: center; justify-content: space-between; gap: 10pt }
.band .col { flex: 0 1 auto !important; }
.band-wrap { display: flex; align-items: center; gap: 10pt; }
.band-wrap > .st, .band-wrap > .row, .band-wrap > .a { flex: 1; }
.logo { width: 34pt; height: 34pt; flex: none; }
.phead { margin: 0 34pt; padding: 18pt 0 6pt; flex: none; display: flex; justify-content: space-between; align-items: flex-start; gap: 12pt; border-bottom: .6pt solid #cbd5e1; }
.phead .a span { font-size: 8.6pt !important; }
.flow { flex: 1; padding: 14pt 34pt 0; overflow: hidden; min-height: 0; }
.foot { flex: none; height: 30pt; padding: 0 34pt; display: flex; align-items: center; justify-content: space-between; font-size: 8.4pt; font-weight: 500; color: #475569; }
.a { overflow-wrap: break-word; }
.a.one, .nw .a, .chip .a { white-space: nowrap; }
.row { display: flex; align-items: stretch; }
.col { min-width: min-content; }
.col > .bx { height: 100%; }
.col > .bx.chip { height: auto !important; align-self: flex-start; }
.ilrow { flex-wrap: nowrap; align-items: baseline; }
.ilrow .chip { display: inline-block; }
.bx { border-radius: 4pt; }
.chip { border-radius: 3pt; }
.flow > [data-cont] { margin-top: 14pt; }
`;

/** Paginates the laid-out sections in the browser; returns where each source page starts. */
function paginate() {
  // the last word of the number as it is read out, for vowel harmony and d/t of the suffix
  const spoken = (n: number) => n % 10 ? ["bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"][(n % 10) - 1] : n % 100 ? ["on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"][(n % 100) / 10 - 1] : "yüz";
  const turkishSuffix = (n: number, text: string) => text.replace(/^(['’])(d|t)(e|a)(ki|n)?(?![a-zçğıöşü])|^(['’])(y?)(e|a)(?![a-zçğıöşü])/, (m, q, _d, _v, rest, q2) => {
    const w = spoken(n), vowel = [...w].reverse().find((c) => "aıoueiöü".includes(c))!, back = "aıou".includes(vowel);
    if (q) return `${q}${"fstkçşhp".includes(w[w.length - 1]) ? "t" : "d"}${back ? "a" : "e"}${rest || ""}`;
    return `${q2}${"aıoueiöü".includes(w[w.length - 1]) ? "y" : ""}${back ? "a" : "e"}`;
  });
  const over = (flow: Element) => flow.scrollHeight > flow.clientHeight + 1;
  const isHeading = (el: Element | null) => {
    if (!el || !el.classList.contains("a")) return false;
    const t = (el.textContent || "").trim();
    if (!t || t.length > 70 || /^\s*(\d{1,3}[.)]|[A-E]\))\s/.test(t) || (/[.?!:;,]$/.test(t) && t.length > 40)) return false;
    const sp = el.querySelector("span") as HTMLElement | null;
    const w = sp ? Number(getComputedStyle(sp).fontWeight) : 400;
    return w >= 600 || (/[A-ZÇĞİÖŞÜ]{3}/.test(t) && t === t.toUpperCase());
  };
  const shrunkAt: Element[] = [];
  const zoom = (els: Element[], z: number) => els.forEach((c) => { (c as HTMLElement).style.zoom = z === 1 ? "" : String(z); });
  // moves trailing content of `srcEl` to `dst` until the page fits; splits a lone box/stack inside
  const splitInto = (srcEl: Element, dst: Element, flow: Element): void => {
    while (over(flow) && srcEl.children.length > 1) dst.prepend(srcEl.lastElementChild!);
    while (srcEl.children.length > 1 && isHeading(srcEl.lastElementChild)) dst.prepend(srcEl.lastElementChild!);
    if (over(flow) && srcEl.children.length === 1) {
      const only = srcEl.firstElementChild as HTMLElement;
      const inner = only.classList.contains("bx") && only.children.length === 1 && only.firstElementChild!.classList.contains("st") ? only.firstElementChild! : only.classList.contains("st") ? only : null;
      if (inner && inner.children.length > 1) {
        const shell = only.cloneNode(false) as HTMLElement;
        shell.style.marginTop = "0";
        let target: Element = shell;
        if (inner !== only) { const s2 = inner.cloneNode(false) as HTMLElement; shell.append(s2); target = s2; }
        dst.prepend(shell);
        splitInto(inner, target, flow);
      } else {
        let z = 1;
        while (over(flow) && z > 0.6) { z -= 0.04; only.style.zoom = String(z); }
        shrunkAt.push(only.closest("section")!);
      }
    }
  };
  for (const pg of [...document.querySelectorAll("section.page:not(.orig)")]) {
    let cur = pg;
    while (over(cur.querySelector(".flow")!) && cur.querySelector(".flow")!.children.length) {
      const next = cur.cloneNode(true) as Element;
      const nf = next.querySelector(".flow")!;
      nf.innerHTML = "";
      cur.after(next);
      const flow = cur.querySelector(".flow")!;
      splitInto(flow, nf, flow);
      const first = nf.firstElementChild as HTMLElement | null;
      if (first) first.style.marginTop = "0";
      if (!nf.children.length) { next.remove(); break; }
      // a spill of a line or two: pull it back and tighten the page a little instead
      const used = Math.max(...[...nf.children].map((c) => c.getBoundingClientRect().bottom)) - nf.getBoundingClientRect().top;
      if (!over(nf) && used < 0.14 * nf.clientHeight) {
        const moved = [...nf.children];
        moved.forEach((c) => flow.append(c));
        let z = 1;
        while (over(flow) && z > 0.88) { z -= 0.02; zoom([...flow.children], z); }
        if (!over(flow)) { next.remove(); break; }
        zoom([...flow.children], 1);
        moved.forEach((c) => nf.append(c));
      }
      cur = next;
    }
  }
  // last resort for a page that is still a little over
  document.querySelectorAll(".flow").forEach((f) => {
    let z = 1;
    while (over(f) && z > 0.86) { z -= 0.02; zoom([...f.children], z); }
    if (z < 1) shrunkAt.push(f.closest("section")!);
  });
  const all = [...document.querySelectorAll("section.page")];
  const map: Record<string, number> = {}, last: Record<string, number> = {};
  const starts = [...document.querySelectorAll("[data-srcstart]")].map((el) => ({ n: Number(el.getAttribute("data-srcstart")), pg: all.indexOf(el.closest("section.page")!) + 1, first: !el.previousElementSibling || el.closest("section.orig") !== null }));
  starts.forEach((s, k) => { map[s.n] = s.pg; const nx = starts[k + 1]; last[s.n] = nx ? Math.max(s.pg, nx.first ? nx.pg - 1 : nx.pg) : all.length; });
  let refs = 0;
  document.querySelectorAll(".ref").forEach((r) => {
    const o = r.getAttribute("data-old")!;
    const v = r.hasAttribute("data-end") ? last[o] : map[o];
    if (!v) return;
    r.textContent = String(v).padStart(Number(r.getAttribute("data-pad")), "0");
    refs++;
    // a Turkish case suffix after the number follows the new number's sound: 12'deki → 16'daki
    const tail = r.nextSibling;
    if (tail && tail.nodeType === 3) tail.textContent = turkishSuffix(v, tail.textContent || "");
  });
  all.forEach((s, i) => s.querySelectorAll(".pno").forEach((p) => { p.textContent = String(i + 1); }));
  const overAt = [...document.querySelectorAll(".flow")].filter(over).map((f) => all.indexOf(f.closest("section")!) + 1);
  return { pages: all.length, map, refs, shrunkAt: shrunkAt.map((s) => all.indexOf(s) + 1), overAt };
}

/** Kept original pages print on white too: near-white paper fills (cream) become white. */
function whitenPaper(doc: mupdf.PDFDocument, index: number) {
  const contents = doc.findPage(index).get("Contents");
  const streams = contents.isArray() ? Array.from({ length: contents.length }, (_, i) => contents.get(i)) : [contents];
  for (const s of streams) {
    const text = s.readStream().asString();
    const next = text.replace(/(^|\s)([\d.]+) ([\d.]+) ([\d.]+) (rg|RG)(?=\s)/g, (m, pre, r, g, bl, op) => {
      const c = [r, g, bl].map(Number);
      return Math.min(...c) >= 0.86 && Math.max(...c) - Math.min(...c) < 0.09 && Math.min(...c) < 1 ? `${pre}1 1 1 ${op}` : m;
    });
    if (next !== text) s.writeStream(next);
  }
}

async function build(slug: string, initKept: boolean) {
  const book = NETFENER_EBOOKS.find((b) => b.slug === slug);
  if (!book || !BOOKS[slug]) throw new Error(`Unknown book ${slug}`);
  const src = JSON.parse(zlib.gunzipSync(fs.readFileSync(`content/ebook-sources/${slug}.json.gz`)).toString()) as { pages: SrcPage[] };
  const running = runningTexts(src.pages);
  const built = src.pages.map((p) => { const m = model(p, { topZone: 80, footZone: 80, running }); return { p, m, body: bodyHtml(m), head: headerHtml(m, p.w) }; });
  const keep = (i: number) => built[i].m.special || built[i].p.n === 1 || (!!BOOKS[slug].back && i === built.length - 1) || bodyWords(built[i].m) < 60;
  const keptPages = built.filter((_, i) => keep(i)).map((b) => b.p.n);

  // the original vector pages the rebuild keeps
  const keptPdf = `content/ebook-sources/${slug}-kept.pdf`;
  const keptList = `content/ebook-sources/${slug}-kept.json`;
  if (initKept) {
    const orig = mupdf.Document.openDocument(fs.readFileSync(`content/ebooks/${book.filename}`), "application/pdf") as mupdf.PDFDocument;
    if (orig.countPages() !== src.pages.length) throw new Error(`${slug}: the PDF is not the one the source was extracted from`);
    const kept = new mupdf.PDFDocument();
    for (const n of keptPages) kept.graftPage(-1, orig, n - 1);
    fs.writeFileSync(keptPdf, kept.saveToBuffer("garbage=compact,compress").asUint8Array());
    fs.writeFileSync(keptList, JSON.stringify(keptPages) + "\n");
  }
  const storedKept = JSON.parse(fs.readFileSync(keptList, "utf8")) as number[];
  const missing = keptPages.filter((n) => !storedKept.includes(n));
  if (missing.length) throw new Error(`${slug}: pages ${missing} would keep their original look but are not in ${keptPdf}`);

  // consecutive pages of one section flow together; a big title (chapter, headword) starts a new page
  const tag = (h: string, n: number, cont: boolean) => h.replace(/^<(div|p) /, `<$1 data-srcstart="${n}"${cont ? " data-cont" : ""} `);
  const sections: string[] = [];
  let open: { head: string; key: string; bg: string; flow: string[] } | null = null;
  const close = () => {
    if (open) sections.push(`<section class="page" style="background:${open.bg}">${open.head}<div class="flow">${open.flow.join("")}</div><div class="foot"><span>netfener.com · ${book.title}</span><span class="pno"></span></div></section>`);
    open = null;
  };
  built.forEach((b, i) => {
    if (keep(i)) { close(); sections.push(`<section class="page orig"><i data-srcstart="${b.p.n}"></i></section>`); return; }
    const key = headerKey(b.m);
    const cont = !!open && open.key === key && firstSize(b.m) < 15 && open.bg === b.m.bg;
    if (!cont) { close(); open = { head: b.head, key, bg: b.m.bg, flow: [] }; }
    if (b.body) open!.flow.push(tag(b.body, b.p.n, cont));
    else open!.flow.push(`<i data-srcstart="${b.p.n}"></i>`);
  });
  close();
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${sections.join("")}</body></html>`;

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const tab = await browser.newPage({ viewport: { width: 900, height: 1200 } });
  await tab.setContent(html, { waitUntil: "load" });
  await tab.evaluate("window.__name = (f) => f"); // tsx's helper for named functions
  await tab.evaluate(() => document.fonts.ready);
  const report = await tab.evaluate(paginate);
  const pdf = await tab.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true });
  await browser.close();
  if (report.overAt.length) throw new Error(`${slug}: pages ${report.overAt} overflow`);

  const doc = mupdf.Document.openDocument(pdf, "application/pdf") as mupdf.PDFDocument;
  const kept = mupdf.Document.openDocument(fs.readFileSync(keptPdf), "application/pdf") as mupdf.PDFDocument;
  for (const n of keptPages) {
    const at = report.map[String(n)] - 1;
    doc.deletePage(at);
    doc.graftPage(at, kept, storedKept.indexOf(n));
    if (!built.find((x) => x.p.n === n)!.m.special && n !== 1 && !(BOOKS[slug].back && n === src.pages.length)) whitenPaper(doc, at);
  }
  fs.writeFileSync(`content/ebooks/${book.filename}`, doc.saveToBuffer("garbage=compact,compress").asUint8Array());

  // preview: the first ten pages, without the contents page (as the original previews)
  const srcOf = (page: number) => Math.max(...Object.entries(report.map).filter(([, p]) => p <= page).map(([n]) => Number(n)));
  const preview: number[] = [];
  for (let p = 1; p <= report.pages && preview.length < 10; p++) if (srcOf(p) !== BOOKS[slug].previewSkip) preview.push(p);
  const sample = new mupdf.PDFDocument();
  for (const p of preview) sample.graftPage(-1, doc, p - 1);
  fs.writeFileSync(`public/ebooks/previews/${slug}.pdf`, sample.saveToBuffer("garbage=compact,compress").asUint8Array());
  const scale = 990 / W;
  // preview 1 is the cover, written by build-ebook-covers.mts
  preview.forEach((p, i) => {
    if (i === 0) return;
    const pix = doc.loadPage(p - 1).toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true);
    fs.writeFileSync(`public/ebooks/previews/${slug}-${i + 1}.jpg`, pix.asJPEG(84));
  });
  console.log(`${slug}: ${src.pages.length} → ${report.pages} pages · ${report.refs} page references · ${keptPages.length} original pages kept${report.shrunkAt.length ? ` · tightened ${report.shrunkAt.length} (${report.shrunkAt.join(",")})` : ""}`);
  return report.pages;
}

const args = process.argv.slice(2);
const slugs = args.filter((a) => !a.startsWith("--"));
for (const slug of slugs.length ? slugs : Object.keys(BOOKS)) await build(slug, args.includes("--init-kept"));
