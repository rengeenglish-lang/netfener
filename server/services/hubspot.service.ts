import "server-only";

/**
 * HubSpot marketing contacts. Needs a private-app token with the crm.objects.contacts.write scope in
 * the HUBSPOT_ACCESS_TOKEN environment variable; without it nothing is sent. Only call this for
 * people who agreed to campaign emails.
 */
const API = "https://api.hubapi.com/crm/v3/objects/contacts";

export const hubspotConfigured = () => Boolean(process.env.HUBSPOT_ACCESS_TOKEN);

/** Creates the contact, or leaves it as it is if HubSpot already has the email. True when HubSpot has it. */
export async function addMarketingContact(email: string, fetcher: typeof fetch = fetch): Promise<boolean> {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) return false;
  const res = await fetcher(API, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ properties: { email, lifecyclestage: "subscriber" } }),
    signal: AbortSignal.timeout(10_000),
  });
  // 409: a contact with this email already exists, which is what we want.
  if (res.ok || res.status === 409) return true;
  console.error("[hubspot] contact not added", res.status, (await res.text().catch(() => "")).slice(0, 300));
  return false;
}
