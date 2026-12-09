/** How long a device counts as signed in after it was last seen (the session cookie's lifetime). */
export const DEVICE_ACTIVE_MS = 8 * 60 * 60 * 1000;

/**
 * A short label for a browser's user agent, such as "Chrome · Windows", so a person can tell their
 * devices apart. Only the browser and operating system are kept; the full user agent is not stored.
 */
export function deviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent) return "Bilinmeyen cihaz";
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /OPR\/|Opera/.test(userAgent)
      ? "Opera"
      : /Firefox\//.test(userAgent)
        ? "Firefox"
        : /Chrome\//.test(userAgent)
          ? "Chrome"
          : /Safari\//.test(userAgent)
            ? "Safari"
            : null;
  const os = /iPhone|iPad|iPod/.test(userAgent)
    ? "iOS"
    : /Android/.test(userAgent)
      ? "Android"
      : /Windows/.test(userAgent)
        ? "Windows"
        : /Mac OS X/.test(userAgent)
          ? "macOS"
          : /Linux/.test(userAgent)
            ? "Linux"
            : null;
  return [browser, os].filter(Boolean).join(" · ") || "Tarayıcı";
}
