/** Explicit endpoint keeps restricted students out of the general server-action transport. */
export async function saveCambridgeAttempt(input: unknown): Promise<{ status: "saved"; id: string } | { status: "guest" | "error" }> {
  const response = await fetch("/api/cambridge/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  if (response.status === 401) return { status: "guest" };
  if (!response.ok) return { status: "error" };
  return response.json();
}
