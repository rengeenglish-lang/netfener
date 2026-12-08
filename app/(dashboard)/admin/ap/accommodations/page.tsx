import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { listAccommodations } from "@/server/services/ap.service";
import { setAccommodationAction } from "@/app/actions/ap";
import { FlashMessage } from "@/components/ap/ApNotice";

export const metadata: Metadata = { title: "AP accommodations" };

/** Admins approve testing accommodations per student: extra time and read-aloud (text-to-speech). */
export default async function ApAccommodationsPage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const user = await requireAdministrator();
  const [{ ok, hata }, rows] = await Promise.all([searchParams, listAccommodations(user)]);
  return (
    <main lang="en" className="space-y-6">
      <section className="dashboard-panel">
        <h1 className="page-title">AP accommodations</h1>
        <p className="page-copy mt-1">Approved accommodations apply to every AP mock the student starts from now on: extra time on every section (and on the clock shown to them), and a read-aloud button for passages, questions and choices.</p>
      </section>
      <FlashMessage ok={ok} error={hata} />
      <section className="dashboard-panel">
        <h2 className="text-lg font-black">Set accommodations</h2>
        <form action={setAccommodationAction} className="mt-3 flex flex-wrap items-end gap-3 text-sm">
          <label className="min-w-[240px] flex-1 font-bold">Student email<input type="email" name="email" required className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal" /></label>
          <label className="font-bold">Extra time
            <select name="extraTimePercent" className="mt-1 block rounded-lg border px-2 py-1.5 font-normal">
              <option value="0">None</option>
              <option value="50">+50% (time and a half)</option>
              <option value="100">+100% (double time)</option>
            </select>
          </label>
          <label className="flex items-center gap-2 pb-2 font-bold"><input type="checkbox" name="textToSpeech" /> Read aloud</label>
          <button type="submit" className="primary-button">Save</button>
        </form>
        <p className="mt-2 text-xs text-[color:var(--muted)]">To remove a student&rsquo;s accommodations, save them with no extra time and read aloud unticked.</p>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        {rows.length ? (
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Student</th><th>Extra time</th><th>Read aloud</th><th>Updated</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.userId} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5"><span className="font-bold">{r.user.name}</span><span className="block text-xs text-[color:var(--muted)]">{r.user.email}</span></td>
                  <td>{r.extraTimePercent ? `+${r.extraTimePercent}%` : "—"}</td>
                  <td>{r.textToSpeech ? "Yes" : "—"}</td>
                  <td>{r.updatedAt.toLocaleDateString("en-GB", { timeZone: "Europe/Istanbul" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">No accommodations yet.</p>
        )}
      </section>
    </main>
  );
}
