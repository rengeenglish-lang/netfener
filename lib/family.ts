/**
 * Family / Friends family profiles. The account that buys Family / Friends (the owner) adds one member profile per
 * extra person paid for (seats − 1); each member has their own dashboard and progress for every
 * exam. Members have no login of their own: the owner switches into a member's dashboard and back.
 */
export const FAMILY_HOME = "/dashboard/aile";

type Profile = { id: string; familyOwnerId: string | null };

/** The account a profile belongs to: the owner for a member, the profile itself otherwise. */
export const familyRootId = (p: Profile) => p.familyOwnerId ?? p.id;

/** Switching is allowed between two different profiles of the same family (owner ⇄ member, member ⇄ member). */
export function canSwitchProfile(from: Profile, to: Profile) {
  return from.id !== to.id && familyRootId(from) === familyRootId(to);
}

export const cleanMemberName = (raw: unknown) => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, 60) : "");

/** Member profiles a Family / Friends purchase allows: everyone paid for except the owner. */
export const memberSlots = (seats: number) => Math.max(0, seats - 1);
