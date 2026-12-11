"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export type SubjectGroup = { label: string; options: string[] };

/**
 * Pick the subjects or exams a teacher teaches: a searchable list of checkboxes in groups, the
 * choices shown as removable chips. Each choice is sent as a "subject" form field.
 */
export function SubjectPicker({ groups, defaultSelected = [], id = "subjects" }: { groups: SubjectGroup[]; defaultSelected?: string[]; id?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr");
    return groups.map((g) => ({ ...g, options: q ? g.options.filter((o) => o.toLocaleLowerCase("tr").includes(q)) : g.options })).filter((g) => g.options.length);
  }, [groups, query]);
  const toggle = (o: string) => setSelected((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]));

  return (
    <div>
      {selected.map((s) => <input key={s} type="hidden" name="subject" value={s} />)}
      <button
        type="button"
        id={id}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        className="auth-input flex min-h-12 w-full flex-wrap items-center gap-1.5 text-left"
      >
        {selected.length ? (
          selected.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-full bg-[color:var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[color:var(--brand)]">
              {s}
              <span
                role="button"
                tabIndex={0}
                aria-label={L(`${s} kaldır`, `Remove ${s}`)}
                onClick={(e) => { e.stopPropagation(); toggle(s); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); toggle(s); } }}
                className="rounded-full hover:bg-black/10"
              >
                <X size={12} aria-hidden="true" />
              </span>
            </span>
          ))
        ) : (
          <span className="text-[color:var(--muted)]">{L("Ders veya sınav seç", "Choose subjects or exams")}</span>
        )}
        <ChevronDown size={16} aria-hidden="true" className={`ml-auto shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div id={`${id}-list`} className="mt-1 rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-2 shadow-lg">
          <label className="flex items-center gap-2 rounded-md border border-[color:var(--border)] px-2 py-1.5">
            <Search size={14} aria-hidden="true" className="text-[color:var(--muted)]" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L("Ara (örn. Biology, IELTS)", "Search (e.g. Biology, IELTS)")} aria-label={L("Ders veya sınav ara", "Search subjects or exams")} className="w-full bg-transparent text-sm outline-none" />
          </label>
          <div className="mt-2 max-h-64 overflow-auto pr-1">
            {shown.map((g) => (
              <fieldset key={g.label} className="mb-2">
                <legend className="px-1 py-1 text-[11px] font-bold uppercase tracking-wide text-[color:var(--muted)]">{g.label}</legend>
                {g.options.map((o) => {
                  const on = selected.includes(o);
                  return (
                    <label key={o} className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-[color:var(--brand-soft)] ${on ? "font-bold" : ""}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(o)} className="sr-only" />
                      <span aria-hidden="true" className={`grid size-4 shrink-0 place-items-center rounded border ${on ? "border-[color:var(--brand)] bg-[color:var(--brand)] text-white" : "border-[color:var(--border)]"}`}>{on ? <Check size={12} /> : null}</span>
                      {o}
                    </label>
                  );
                })}
              </fieldset>
            ))}
            {shown.length ? null : <p className="px-2 py-3 text-sm text-[color:var(--muted)]">{L("Sonuç yok. Listede yoksa aşağıdaki “Diğer” kutusuna yaz.", "No results. If it is not in the list, write it in the “Other” box below.")}</p>}
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-[color:var(--border)] pt-2 text-xs">
            <span className="text-[color:var(--muted)]">{L(`${selected.length} seçildi`, `${selected.length} selected`)}</span>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full bg-[color:var(--brand)] px-3 py-1 font-bold text-white">Tamam</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
