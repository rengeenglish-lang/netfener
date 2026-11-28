import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { STARTERS_1 } from "../content/cambridge-tests/starters-1";
import { STARTERS_2 } from "../content/cambridge-tests/starters-2";
import { STARTERS_3 } from "../content/cambridge-tests/starters-3";
import { STARTERS_4 } from "../content/cambridge-tests/starters-4";
import type { Artwork } from "../content/cambridge-tests/types";

for (const exam of [STARTERS_1, STARTERS_2, STARTERS_3, STARTERS_4]) test(`${exam.id}: artwork exists, atlas cells and hotspots are valid`, () => {
  let artworks = 0;
  const visit = (item: unknown) => {
    if (!item || typeof item !== "object") return;
    const record = item as Record<string, unknown>;
    if (record.artwork) {
      const art = record.artwork as Artwork;
      artworks++;
      assert.ok(existsSync(join(process.cwd(), "public", art.src)), art.src);
      assert.ok(art.alt && art.width > 0 && art.height > 0);
      const png = readFileSync(join(process.cwd(), "public", art.src));
      assert.equal(png.readUInt32BE(16), art.width, `${art.src} width`);
      assert.equal(png.readUInt32BE(20), art.height, `${art.src} height`);
      if (art.frame) assert.ok(art.frame.index >= 0 && art.frame.index < art.frame.columns * art.frame.rows);
    }
    if ("x" in record) {
      assert.ok(Number(record.x) >= 0 && Number(record.x) <= 100);
      assert.ok(Number(record.y) >= 0 && Number(record.y) <= 100);
    }
    for (const value of Object.values(record)) visit(value);
  };
  visit(exam);
  assert.ok(artworks >= 40);
  for (const paper of exam.papers) for (const { task } of paper.parts) {
    if ("scene" in task && task.scene) assert.ok(task.scene.artwork);
    if (task.kind === "listen-tick") for (const item of task.items) for (const pic of item.pics) assert.ok(pic.artwork);
    if (task.kind === "picture-yesno" || task.kind === "spell") for (const item of task.items) assert.ok(item.pic.artwork);
  }
});
