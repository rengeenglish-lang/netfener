import { ArrowRight, Trash2 } from "lucide-react";
import { removeFamilyMemberAction, switchProfileAction } from "@/app/actions/family";

const COLOURS = ["#5b49d6", "#e8453c", "#2e4fb0", "#10b981"];

/** One family profile: switch into its own dashboard (its own progress), or remove it (owner only). */
export function FamilyMemberCard({ id, name, index, current = false, removable = false, label }: { id: string; name: string; index: number; current?: boolean; removable?: boolean; label?: string }) {
  const colour = COLOURS[index % COLOURS.length];
  return (
    <article className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-5" style={{ borderColor: `${colour}55` }}>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full text-xl font-black text-white" style={{ background: colour }} aria-hidden="true">{name.slice(0, 1).toLocaleUpperCase("tr")}</span>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-black text-[color:var(--foreground)]">{name}</h3>
          <p className="text-xs font-bold text-[color:var(--muted)]">{label ?? "Aile üyesi"}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {current ? (
          <span className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">Şu an bu profildesin</span>
        ) : (
          <form action={switchProfileAction.bind(null, id)}>
            <button type="submit" className="primary-button !min-h-10 !py-2">{label === "Ana hesap" ? "Ana hesaba dön" : "Paneline geç"} <ArrowRight size={16} aria-hidden="true" /></button>
          </form>
        )}
        {removable ? (
          <form action={removeFamilyMemberAction.bind(null, id)}>
            <button type="submit" className="ghost-button !min-h-10 !px-3 text-[color:var(--danger)]" aria-label={`${name} profilini sil`} title="Profili ve kayıtlarını sil">
              <Trash2 size={16} aria-hidden="true" /> Kaldır
            </button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
