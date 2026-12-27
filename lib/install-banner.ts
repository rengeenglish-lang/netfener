/** "Şimdi değil" on the install banner keeps it away this long. */
export const INSTALL_BANNER_SNOOZE_DAYS = 3;

/** Whether the install banner may drop down now: not snoozed, and not already shown in this visit. */
export function mayShowInstallBanner(snoozedUntil: string | null, seenThisVisit: string | null, now = Date.now()) {
  if (seenThisVisit) return false;
  const until = Number(snoozedUntil);
  return !(Number.isFinite(until) && until > now);
}
