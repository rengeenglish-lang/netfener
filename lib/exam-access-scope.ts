/** Account-level boundary; it never grants Premium, purchases or staff privileges. */
export type ExamAccessScope = "ALL" | "CAMBRIDGE_ONLY";
export const CAMBRIDGE_HOME = "/cambridge/testler";
const within = (path: string, root: string) => path === root || path.startsWith(`${root}/`);

export function cambridgeRequestAllowed(path: string, method: string, serverAction = false): boolean {
  // Server actions can be invoked at unrelated page URLs. Restricted accounts use explicit
  // Cambridge API endpoints instead; never trust the page URL to identify a server action.
  if (serverAction) return false;
  if (within(path, "/api/auth")) return method === "GET" || method === "POST";
  if (path === "/api/cambridge/attempts" || path === "/api/study-time") return method === "POST";
  if (method !== "GET" && method !== "HEAD") return false;
  return within(path, CAMBRIDGE_HOME)
    || within(path, "/dashboard/cambridge")
    || path === "/dashboard/calisma-suresi"
    || within(path, "/legal") // Account restrictions must not hide privacy or contractual information.
    || within(path, "/images/cambridge") || within(path, "/audio/cambridge")
    || within(path, "/_next/static") || path === "/_next/image"
    || ["/sign-in", "/netfener-logo.svg", "/netfener-logo-white.svg", "/favicon.ico", "/icon-192.png", "/icon-512.png", "/sw.js"].includes(path);
}
