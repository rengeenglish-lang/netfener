/** Campaign labels only: no cookies, visitor IDs, referrer URLs or click IDs. */
export const CAMPAIGN_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
export type CampaignAttribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content?: string;
};

const TAG = /^[a-z0-9][a-z0-9_-]*$/;

/** Reject repeated, malformed or overlong values rather than saving arbitrary query/form data. */
export function parseCampaignAttribution(input: Record<string, unknown>): CampaignAttribution | null {
  const tags: Partial<CampaignAttribution> = {};
  for (const field of CAMPAIGN_FIELDS) {
    const value = input[field];
    if (value === undefined || value === null || value === "") {
      if (field === "utm_content") continue;
      return null;
    }
    const maxLength = field === "utm_source" || field === "utm_medium" ? 40 : 100;
    if (typeof value !== "string" || value.length > maxLength || !TAG.test(value)) return null;
    tags[field] = value;
  }
  return tags as CampaignAttribution;
}

export type CampaignRegistration = {
  userId: string | null;
  metadata: unknown;
  createdAt: Date;
};
export type CampaignActivity = { userId: string | null; createdAt: Date };

/** Distinct new accounts, activated learners and paid customers, grouped by the signup link. */
export function summarizeCampaignRegistrations(
  registrations: CampaignRegistration[],
  practice: CampaignActivity[],
  paidOrders: CampaignActivity[],
) {
  const groups = new Map<string, { attribution: CampaignAttribution; users: Set<string>; active: Set<string>; paid: Set<string> }>();
  const users = new Map<string, { key: string; registeredAt: Date }>();
  for (const row of [...registrations].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    if (!row.userId || users.has(row.userId) || !row.metadata || typeof row.metadata !== "object" || Array.isArray(row.metadata)) continue;
    const attribution = parseCampaignAttribution(row.metadata as Record<string, unknown>);
    if (!attribution) continue;
    const key = JSON.stringify(CAMPAIGN_FIELDS.map((field) => attribution[field] ?? ""));
    let group = groups.get(key);
    if (!group) groups.set(key, (group = { attribution, users: new Set(), active: new Set(), paid: new Set() }));
    group.users.add(row.userId);
    users.set(row.userId, { key, registeredAt: row.createdAt });
  }
  for (const [events, field] of [[practice, "active"], [paidOrders, "paid"]] as const) {
    for (const event of events) {
      const user = event.userId ? users.get(event.userId) : undefined;
      if (user && event.createdAt >= user.registeredAt) groups.get(user.key)![field].add(event.userId!);
    }
  }
  return [...groups.values()].map((group) => ({
    ...group.attribution,
    registrations: group.users.size,
    activatedLearners: group.active.size,
    payingCustomers: group.paid.size,
  })).sort((a, b) => b.registrations - a.registrations);
}
