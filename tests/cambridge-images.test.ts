import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CAMBRIDGE_TESTS, LEVELS } from "@/content/cambridge-tests/registry";
import { CAMBRIDGE_IMAGES, pictureImage, pictureTokens } from "@/lib/cambridge-images";
import { Illustration } from "@/components/cambridge/Illustration";
import { PicCard, SceneView } from "@/components/cambridge/Pictures";

function pictureKeys(value: unknown): string[] {
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value)) return value.flatMap(pictureKeys);
  return Object.entries(value).flatMap(([key, entry]) => key === "e" && typeof entry === "string" ? [entry] : pictureKeys(entry));
}

test("every picture in every Cambridge paper and level has a real local image", () => {
  const keys = [...pictureKeys(CAMBRIDGE_TESTS), ...pictureKeys(LEVELS)];
  assert.ok(CAMBRIDGE_TESTS.length >= 275);
  assert.ok(keys.length > 1000);
  for (const key of new Set(keys)) {
    for (const token of pictureTokens(key)) {
      const image = pictureImage(token);
      assert.ok(image, `Missing illustration for ${token} in ${key}`);
      assert.ok(image.cell >= 0 && image.cell < 64);
      assert.ok(image.rect && image.rect.w > 0 && image.rect.h > 0, `Missing crop for ${token}`);
      const file = `public/images/cambridge/sheet-${image.sheet}.webp`;
      assert.ok(existsSync(file), file);
      assert.ok(statSync(file).size > 10000, `Empty image sheet: ${file}`);
    }
  }
});

test("picture and scene renderers use artwork without exposing emoji or answer words", () => {
  const cat = renderToStaticMarkup(createElement(PicCard, { pic: { e: "🐱" } }));
  assert.ok(cat.includes("/images/cambridge/sheet-0.webp"));
  assert.ok(!cat.includes("🐱"));
  assert.ok(!cat.includes('aria-label="cat"'));
  const scene = renderToStaticMarkup(createElement(SceneView, { scene: { bg: "park", items: [{ e: "🐕", x: 30, y: 70, tag: "A" }] }, label: "Test picture", marks: { A: "red" } }));
  assert.ok(scene.includes("30%") && scene.includes("70%"));
  assert.ok(scene.includes("#ef4444"));
  assert.ok(scene.includes(">A</span>"));
  assert.ok(!scene.includes("🐕"));
});

test("compound story images preserve every subject and repeated object", () => {
  const markup = renderToStaticMarkup(createElement(Illustration, { value: "👦🍎🍎🍎⬇️😮" }));
  assert.equal((markup.match(/background-image:/g) ?? []).length, 6);
  for (const token of pictureTokens("👦🍎⬇️😮")) assert.ok(!markup.includes(token));
  assert.equal(pictureTokens("👨‍👩‍👧").length, 1, "families remain a single picture");
  assert.ok(CAMBRIDGE_IMAGES.size >= 568);
});

test("listening clock choices preserve exact hours and half-hours", () => {
  const clock = renderToStaticMarkup(createElement(Illustration, { value: "🕢" }));
  assert.ok(clock.includes("rotate(225 50 50)"), "hour hand at 7:30");
  assert.ok(clock.includes("rotate(180 50 50)"), "minute hand at 30 minutes");
  assert.ok(!clock.includes("🕢"));
});
