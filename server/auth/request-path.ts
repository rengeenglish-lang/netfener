import "server-only";
import { headers } from "next/headers";

/** The path of the page being opened, as the proxy saw it (empty outside the proxy's matched paths). */
export async function requestPath() {
  return (await headers()).get("x-nf-path") ?? "";
}
