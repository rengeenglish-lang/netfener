/**
 * Extracts a book PDF into the page source that scripts/build-legacy-books.mts lays out again:
 * every filled/stroked shape (boxes, table cells, chips) and every text line with its styled
 * spans (font, size, weight, colour, position). It was run once on the original PDFs of the
 * books that have no generator; the sources live in content/ebook-sources/.
 *
 *   node scripts/legacy-books/extract.mjs <slug> [pdf]
 */
import fs from "fs";
import zlib from "node:zlib";
import * as m from "mupdf";
const [book, pdfPath = `content/ebooks/netfener-${book}.pdf`] = process.argv.slice(2);
const d = m.Document.openDocument(fs.readFileSync(pdfPath), "application/pdf");
const R = (v) => Math.round(v * 10) / 10;
const hex = (c) => !c || !c.length ? null : "#" + (c.length === 1 ? [c[0], c[0], c[0]] : c.length === 4 ? [1 - Math.min(1, c[0] + c[3]), 1 - Math.min(1, c[1] + c[3]), 1 - Math.min(1, c[2] + c[3])] : c).map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
const pages = [];
for (let i = 0; i < d.countPages(); i++) {
  const page = d.loadPage(i);
  const shapes = [];
  const dev = new m.Device({
    fillPath(path, eo, ctm, cs, color, alpha) { const b = path.getBounds(null, ctm); shapes.push({ k: "f", b: b.map(R), c: hex(color), a: R(alpha) }); },
    strokePath(path, st, ctm, cs, color, alpha) { const b = path.getBounds(st, ctm); shapes.push({ k: "s", b: b.map(R), c: hex(color), a: R(alpha) }); },
    fillImage(img, ctm) { shapes.push({ k: "i", b: [ctm[4], ctm[5], ctm[4] + ctm[0], ctm[5] + ctm[3]].map(R) }); },
  });
  page.run(dev, m.Matrix.identity);
  const blocks = []; let blk, line, span;
  page.toStructuredText("preserve-whitespace,preserve-spans").walk({
    beginTextBlock(b) { blk = { b: b.map(R), lines: [] }; blocks.push(blk); },
    beginLine(b) { line = { b: b.map(R), spans: [], chars: [] }; blk.lines.push(line); span = null; },
    endLine() {
      // letter-spaced lines ("C E V A P  A N A H T A R I"): rebuild words from the gaps
      const cs = line.chars, solid = cs.filter((c) => c.ch !== " ");
      const spaced = solid.length >= 4 && cs.filter((c, i) => c.ch !== " " && cs[i + 1] && cs[i + 1].ch === " ").length >= 0.7 * (solid.length - 1);
      if (spaced) {
        const gaps = solid.slice(1).map((c, i) => c.x0 - solid[i].x1).sort((a, b) => a - b);
        const med = gaps[Math.floor(gaps.length / 2)] || 0;
        for (const sp of line.spans) { sp.t = ""; sp.ls = 1; }
        solid.forEach((c, i) => { const prev = solid[i - 1]; if (prev && c.x0 - prev.x1 > med * 1.6 + 0.5 && c.span === prev.span) c.span.t += " "; c.span.t += c.ch; });
        line.spans = line.spans.filter((s) => s.t);
      }
      delete line.chars;
    },
    onChar(ch, origin, font, size, quad, color) {
      const f = font.getName().replace(/^[A-Z]{6}\+/, ""), bold = font.isBold() || /Bold|Black|Heavy/.test(f), it = font.isItalic() || /Italic|Oblique/.test(f);
      const c = hex(color), s = R(size);
      // letter-spaced text has no space glyphs: a gap wider than ~1/3 em is a word break
      if (span && ch !== " " && !/\s$/.test(span.t) && quad[0] - span.x1 > 0.2 * size) span.t += " ";
      if (span && span.f === f && span.s === s && span.c === c) { span.t += ch; span.x1 = R(quad[2]); }
      else { span = { t: ch, f, s, c, bold: bold ? 1 : 0, it: it ? 1 : 0, x0: R(quad[0]), x1: R(quad[2]) }; line.spans.push(span); }
      line.chars.push({ ch, x0: quad[0], x1: quad[2], span });
    },
  });
  pages.push({ n: i + 1, w: R(page.getBounds()[2]), h: R(page.getBounds()[3]), shapes, blocks });
}
const out = `content/ebook-sources/${book}.json.gz`;
fs.writeFileSync(out, zlib.gzipSync(JSON.stringify({ book, pages }), { level: 9 }));
console.log(book, pages.length, "pages →", out, (fs.statSync(out).size / 1e6).toFixed(2) + "MB");
