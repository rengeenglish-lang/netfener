export type ExamFact = { value: string; label: string };

/** A card's small fact tiles (topics, mocks, score scale). Facts with no real value are left out upstream. */
export function ExamFacts({ facts }: { facts: ExamFact[] }) {
  if (!facts.length) return null;
  return (
    <dl className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(facts.length, 4)}, minmax(0, 1fr))` }}>
      {facts.map((f) => (
        <div key={f.label} className="flex flex-col-reverse rounded-xl bg-[color:var(--canvas)] px-3 py-2">
          <dt className="text-[11px] font-semibold text-[color:var(--muted)]">{f.label}</dt>
          <dd className="text-lg font-black leading-tight">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The coloured top of an exam card: the exam's name big, a short line under it, an optional tag. */
export function ExamBand({ name, sub, colour, tag }: { name: string; sub: string; colour: string; tag?: string }) {
  return (
    <div className="relative flex h-24 items-end justify-between gap-3 px-5 pb-4 text-white" style={{ background: `linear-gradient(135deg, ${colour}, color-mix(in srgb, ${colour} 62%, #000))` }}>
      <span className="text-3xl font-black tracking-[-.02em]">{name}</span>
      <span className="text-right text-xs font-bold opacity-90">{sub}</span>
      {tag ? <span className="absolute right-3 top-3 rounded-full bg-white/25 px-2.5 py-1 text-[11px] font-black">{tag}</span> : null}
    </div>
  );
}
