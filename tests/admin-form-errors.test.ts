import { test } from "node:test";
import assert from "node:assert/strict";
import { toSlug } from "@/lib/slug";
import { errorText } from "@/lib/form-error";
import { productSchema } from "@/lib/validation/admin";

const base = { title: "YDS Grup", category: "PREP_GROUP", basePrice: 0, salePrice: 0 };

test("slugs typed with Turkish letters and spaces are cleaned up", () => {
  assert.equal(toSlug("YDS Grup Kursu – Şubat"), "yds-grup-kursu-subat");
  assert.equal(toSlug("İngilizce Çeviri (TR→EN)"), "ingilizce-ceviri-tr-en");
  assert.equal(toSlug("  yökdil_sağlık  "), "yokdil-saglik");
  const parsed = productSchema.parse({ ...base, slug: "YDS Grup Kursu Şubat" });
  assert.equal(parsed.slug, "yds-grup-kursu-subat");
});

test("a syllabus summary longer than 500 characters can be saved", () => {
  assert.equal(productSchema.safeParse({ ...base, slug: "yds-grup", syllabusSummary: "x".repeat(1500) }).success, true);
});

test("validation errors read as short Turkish lines, one per field, not JSON", () => {
  const result = productSchema.safeParse({ ...base, slug: "!!", syllabusSummary: "x".repeat(2500) });
  assert.equal(result.success, false);
  const text = errorText(result.error, "Kaydedilemedi.");
  assert.equal(text, "Slug (URL): en az 3 karakter olmalı. Müfredat özeti: en fazla 2000 karakter olabilir.");
  assert.doesNotMatch(text, /[[{]/);
  assert.equal(errorText(new Error(JSON.stringify(result.error!.issues)), "x"), text);
  assert.equal(errorText("oops", "Kaydedilemedi."), "Kaydedilemedi.");
});
