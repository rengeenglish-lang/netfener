import { test } from "node:test";
import assert from "node:assert/strict";
import { registerSchema } from "@/lib/validation/auth";
import { COUNTRY_CODES, countryName, countryOptions, TR_PROVINCES } from "@/lib/geo";

const base = { name: "Ayşe Yılmaz", email: "ayse@example.com", password: "Deneme-12345" };

test("sign-up needs a city and a real country code", () => {
  assert.equal(registerSchema.safeParse({ ...base, city: "Ankara", country: "TR" }).success, true);
  assert.equal(registerSchema.safeParse({ ...base, city: " İzmir ", country: "tr" }).data?.country, "TR");
  assert.equal(registerSchema.safeParse({ ...base, city: "", country: "TR" }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, city: "Ankara", country: "" }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, city: "Ankara", country: "ZZ" }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, city: "Ankara" }).success, false);
});

test("country list: unique codes, Türkiye first, names follow the language", () => {
  assert.equal(new Set(COUNTRY_CODES).size, COUNTRY_CODES.length);
  assert.equal(countryOptions("tr")[0].code, "TR");
  assert.equal(countryOptions("en").length, COUNTRY_CODES.length);
  assert.equal(countryName("DE", "tr"), "Almanya");
  assert.equal(countryName("DE", "en"), "Germany");
  assert.equal(countryName(null, "en"), "");
  assert.equal(TR_PROVINCES.length, 81);
});
