import { test } from "node:test";
import assert from "node:assert/strict";
import { connectLine } from "../components/cambridge/line-matching";

test("assign, move and toggle connections without duplicate ownership", () => {
  const original = ["A", "B", undefined];
  assert.deepEqual(connectLine(original, 2, "A"), [undefined, "B", "A"]);
  assert.deepEqual(original, ["A", "B", undefined]);
  assert.deepEqual(connectLine(original, 0, "A"), [undefined, "B", undefined]);
  assert.deepEqual(connectLine(original, 0, "C"), ["C", "B", undefined]);
});
