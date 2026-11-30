import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCampaignAttribution, summarizeCampaignRegistrations } from "../lib/acquisition";

const campaign = {
  utm_source: "meta",
  utm_medium: "paid_social",
  utm_campaign: "netfener_free_membership",
  utm_content: "free_membership_static",
};

test("signup campaign tags retain only bounded campaign labels", () => {
  assert.deepEqual(parseCampaignAttribution({ ...campaign, email: "private@example.test", fbclid: "click-id", url: "https://example.test" }), campaign);
  assert.deepEqual(parseCampaignAttribution({ ...campaign, utm_content: "" }), {
    utm_source: "meta", utm_medium: "paid_social", utm_campaign: "netfener_free_membership",
  });
  for (const bad of ["https://example.test", "private@example.test", "<script>", "with space", "a\nb", ["meta", "meta"], 42, "a".repeat(101)]) {
    assert.equal(parseCampaignAttribution({ ...campaign, utm_campaign: bad }), null, String(bad));
  }
  assert.equal(parseCampaignAttribution({ ...campaign, utm_source: "m".repeat(41) }), null);
  assert.equal(parseCampaignAttribution({ ...campaign, utm_content: ["first", "second"] }), null);
  assert.equal(parseCampaignAttribution({ utm_source: "meta" }), null);
  assert.equal(parseCampaignAttribution({}), null);
});

test("campaign report counts accounts once, keeps creatives separate and excludes earlier activity", () => {
  const registeredAt = new Date("2026-11-30T12:00:00Z");
  const after = new Date("2026-11-30T13:00:00Z");
  const before = new Date("2026-11-30T11:00:00Z");
  const rows = [
    { userId: "student-1", metadata: campaign, createdAt: registeredAt },
    { userId: "student-1", metadata: { ...campaign, utm_content: "later" }, createdAt: after },
    { userId: "student-2", metadata: campaign, createdAt: registeredAt },
    { userId: "student-3", metadata: { ...campaign, utm_content: "product_demo" }, createdAt: registeredAt },
    { userId: null, metadata: campaign, createdAt: registeredAt },
    { userId: "invalid", metadata: { utm_source: "https://example.test" }, createdAt: registeredAt },
  ];
  const report = summarizeCampaignRegistrations(rows, [
    { userId: "student-1", createdAt: after }, { userId: "student-1", createdAt: after },
    { userId: "student-2", createdAt: before }, { userId: "unattributed", createdAt: after },
  ], [
    { userId: "student-1", createdAt: after }, { userId: "student-1", createdAt: after },
    { userId: "student-3", createdAt: before },
  ]);
  assert.deepEqual(report, [
    { ...campaign, registrations: 2, activatedLearners: 1, payingCustomers: 1 },
    { ...campaign, utm_content: "product_demo", registrations: 1, activatedLearners: 0, payingCustomers: 0 },
  ]);
});

