import { ArrowRight, Trash2 } from "lucide-react";
import { removeFamilyMemberAction, switchProfileAction } from "@/app/actions/family";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const COLOURS = ["#5b49d6", "#e8453c", "#2e4fb0", "#10b981"];

/** One family profile: switch into its own dashboard (its own progress), or remove it (owner only). */
export async function FamilyMemberCard({ id, name, index, current = false, removable = false, label }: { id: string; name: string; index: number; current?: boolean; removable?: boolean; label?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const colour = COLOURS[index % COLOURS.length];
  return (
    <article className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-5" style={{ borderColor: `${colour}55` }}>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full text-xl font-black text-white" style={{ background: colour }} aria-hidden="true">{name.slice(0, 1).toLocaleUpperCase("tr")}</span>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-black text-[color:var(--foreground)]">{name}</h3>
          <p className="text-xs font-bold text-[color:var(--muted)]">{label === "Ana hesap" ? L("Ana hesap", "Main account") : label ?? L("Aile üyesi", "Family member")}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {current ? (
          <span className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">{L("Şu an bu profildesin", "You're on this profile now")}</span>
        ) : (
          <form action={switchProfileAction.bind(null, id)}>
            <button type="submit" className="primary-button !min-h-10 !py-2">{label === "Ana hesap" ? L("Ana hesaba dön", "Back to main account") : L("Paneline geç", "Go to their panel")} <ArrowRight size={16} aria-hidden="true" /></button>
          </form>
        )}
        {removable ? (
          <form action={removeFamilyMemberAction.bind(null, id)}>
            <button type="submit" className="ghost-button !min-h-10 !px-3 text-[color:var(--danger)]" aria-label={L(`${name} profilini sil`, `Delete ${name}'s profile`)} title={L("Profili ve kayıtlarını sil", "Delete the profile and its records")}>
              <Trash2 size={16} aria-hidden="true" /> {L("Kaldır", "Remove")}
            </button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
