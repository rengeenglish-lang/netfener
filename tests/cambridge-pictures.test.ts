import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PICTURE_ART } from "@/content/cambridge-tests/picture-art";

type Picture = { e: string; name: string; slug: string; levels: string[] };
const pictures: Picture[] = JSON.parse(readFileSync("scripts/cambridge-pictures/pictures.json", "utf8"));

test("the picture list has one entry per emoji, each with a unique file name", () => {
  assert.equal(new Set(pictures.map((p) => p.e)).size, pictures.length);
  assert.equal(new Set(pictures.map((p) => p.slug)).size, pictures.length);
  for (const p of pictures) assert.match(p.slug, /^[a-z0-9-]+$/, p.e);
});

test("every illustrated picture the tests show has its image file", () => {
  const known = new Map(pictures.map((p) => [p.e, p.slug]));
  for (const [e, slug] of Object.entries(PICTURE_ART)) {
    assert.equal(known.get(e), slug, e);
    assert.ok(existsSync(`public/images/cambridge/${slug}.webp`), slug);
  }
});
