import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { addedToolKeys, myTools, setToolAdded } from "../server/services/added-tools.service";
import { DEFAULT_TOOLS } from "../lib/addable-tools";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("a learner's menu shows the default tools until they add their own, in the order added", async () => {
  const user = await db.user.create({ data: { name: "Tools", email: `tools${randomUUID()}@example.test` } });
  assert.deepEqual(await myTools(user.id), { tools: DEFAULT_TOOLS, added: false });
  await setToolAdded(user.id, "sozluk", true);
  await setToolAdded(user.id, "kelime-oyunlari", true);
  await setToolAdded(user.id, "sozluk", true); // adding twice is harmless
  assert.deepEqual((await myTools(user.id)).tools, ["sozluk", "kelime-oyunlari"]);
  await setToolAdded(user.id, "sozluk", false);
  assert.deepEqual(await addedToolKeys(user.id), ["kelime-oyunlari"]);
});
