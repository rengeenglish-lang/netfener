/**
 * Cambridge test pictures: swap the emoji flashcards for illustrated pictures, made by hand in the Gemini app.
 *
 * Pictures are drawn nine at a time: Gemini makes one 3×3 grid per "sheet", this script cuts the grid into
 * single pictures. The picture list (emoji, English name, file slug) is scripts/cambridge-pictures/pictures.json;
 * sheet N always holds pictures (N-1)*9+1 … N*9 of that list, so sheet numbers never move.
 *
 *   npx tsx scripts/cambridge-pictures.mts prompts [--level starters]
 *       Writes scripts/cambridge-pictures/PROMPTS.md: one Gemini prompt per sheet still missing pictures.
 *
 *   npx tsx scripts/cambridge-pictures.mts import <folder>
 *       Reads sheet-NN.png/.jpg/.jpeg/.webp from <folder> (rename each Gemini download to its sheet number),
 *       cuts each 3×3 grid into nine pictures in public/images/cambridge/<slug>.webp,
 *       and rewrites content/cambridge-tests/picture-art.ts so the tests show them instead of the emoji.
 *
 *   npx tsx scripts/cambridge-pictures.mts manifest
 *       Only rewrites picture-art.ts from the files already in public/images/cambridge.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

type Picture = { e: string; name: string; slug: string; levels: string[] };

const ROOT = process.cwd();
const LIST = path.join(ROOT, "scripts/cambridge-pictures/pictures.json");
const PROMPTS = path.join(ROOT, "scripts/cambridge-pictures/PROMPTS.md");
const OUT_DIR = path.join(ROOT, "public/images/cambridge");
const MANIFEST = path.join(ROOT, "content/cambridge-tests/picture-art.ts");
const PER_SHEET = 9;
const GRID = 3;
const SIZE = 320;

const pictures: Picture[] = JSON.parse(await readFile(LIST, "utf8"));
const sheetCount = Math.ceil(pictures.length / PER_SHEET);
const sheet = (n: number) => pictures.slice((n - 1) * PER_SHEET, n * PER_SHEET);
const have = (p: Picture) => existsSync(path.join(OUT_DIR, `${p.slug}.webp`));

function prompt(items: Picture[]) {
  return [
    "Create ONE square image: a 3×3 grid of nine equal square cells, separated by thin light-grey lines, on a plain white background.",
    "Each cell shows exactly ONE thing, centred, filling about 70% of its cell, nothing touching the cell edges.",
    "Style: bright, friendly children's picture-book illustration for 6–10 year olds; soft rounded shapes, clean dark outlines, gentle shading, the same style in every cell.",
    "No text, letters, numbers or labels anywhere. People are friendly cartoon children or adults.",
    "Fill the cells row by row, left to right:",
    ...items.map((p, i) => `${i + 1}. ${p.name}`),
  ].join("\n");
}

async function writePrompts(level?: string) {
  const parts = ["# Cambridge pictures: Gemini prompts", "", "For each sheet: paste the prompt into Gemini, download the image, rename it to the file name shown (e.g. `sheet-01.png`) and put it in the *cambridge pictures* folder.", "Then run `npx tsx scripts/cambridge-pictures.mts import \"<that folder>\"`.", ""];
  let todo = 0;
  for (let n = 1; n <= sheetCount; n++) {
    const items = sheet(n);
    if (level && !items.some((p) => p.levels.includes(level))) continue;
    if (items.every(have)) continue;
    todo++;
    parts.push(`## sheet-${String(n).padStart(2, "0")}  (${items.map((p) => p.e).join(" ")})`, "", "```", prompt(items), "```", "");
  }
  await writeFile(PROMPTS, parts.join("\n"));
  console.log(`${todo} sheet(s) to make → ${path.relative(ROOT, PROMPTS)}`);
}

/** Cut one cell out of the grid, trim the white space and grid lines around the drawing, and square it up. */
async function cell(img: Buffer, w: number, h: number, row: number, col: number) {
  const cw = w / GRID;
  const ch = h / GRID;
  const inset = 0.05;
  const left = Math.round(col * cw + cw * inset);
  const top = Math.round(row * ch + ch * inset);
  const width = Math.round(cw * (1 - 2 * inset));
  const height = Math.round(ch * (1 - 2 * inset));
  const cut = await sharp(img).extract({ left, top, width, height }).flatten({ background: "#ffffff" }).toBuffer();
  let trimmed = cut;
  try {
    trimmed = await sharp(cut).trim({ background: "#ffffff", threshold: 28 }).toBuffer();
  } catch {
    // A blank cell cannot be trimmed; keep it as it is so the problem is visible.
  }
  return sharp(trimmed)
    .resize(SIZE - 24, SIZE - 24, { fit: "contain", background: "#ffffff" })
    .extend({ top: 12, bottom: 12, left: 12, right: 12, background: "#ffffff" })
    .webp({ quality: 84 })
    .toBuffer();
}

async function importSheets(dir: string) {
  await mkdir(OUT_DIR, { recursive: true });
  const files = (await readdir(dir)).filter((f) => /^sheet-?\d+\.(png|jpe?g|webp)$/i.test(f));
  if (!files.length) throw new Error(`No sheet-NN.png/.jpg/.webp files in ${dir}`);
  for (const f of files.sort()) {
    const n = Number(/\d+/.exec(f)![0]);
    const items = sheet(n);
    if (!items.length) {
      console.warn(`${f}: there is no sheet ${n} (last is ${sheetCount}), skipped`);
      continue;
    }
    const img = await readFile(path.join(dir, f));
    const { width, height } = await sharp(img).metadata();
    if (!width || !height) throw new Error(`${f}: not an image`);
    for (let i = 0; i < items.length; i++) {
      const webp = await cell(img, width, height, Math.floor(i / GRID), i % GRID);
      await writeFile(path.join(OUT_DIR, `${items[i].slug}.webp`), webp);
    }
    console.log(`${f} → ${items.map((p) => p.slug).join(", ")}`);
  }
  await writeManifest();
}

async function writeManifest() {
  const done = pictures.filter(have);
  const body = done.map((p) => `  ${JSON.stringify(p.e)}: ${JSON.stringify(p.slug)},`).join("\n");
  await writeFile(
    MANIFEST,
    `// Generated by scripts/cambridge-pictures.mts: do not edit by hand.\n` +
      `/** Emoji that have an illustrated picture, mapped to its file in public/images/cambridge/<slug>.webp. */\n` +
      `export const PICTURE_ART: Record<string, string> = {\n${body}${body ? "\n" : ""}};\n`,
  );
  console.log(`${done.length}/${pictures.length} pictures ready → ${path.relative(ROOT, MANIFEST)}`);
}

const [cmd, arg, val] = process.argv.slice(2);
if (cmd === "prompts") await writePrompts(arg === "--level" ? val : undefined);
else if (cmd === "import" && arg) await importSheets(arg);
else if (cmd === "manifest") await writeManifest();
else {
  console.log("Usage: prompts [--level starters] | import <folder> | manifest");
  process.exitCode = 1;
}
