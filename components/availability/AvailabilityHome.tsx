import Link from "next/link";
import { weekRange } from "@/lib/availability";
import { listGroupSlots } from "@/server/services/group-availability.service";
import { SlotCard } from "./SlotCard";
import { AvailabilityRefresh } from "./AvailabilityRefresh";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
export async function AvailabilityHome() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { start, end } = weekRange();
  const slots = (await listGroupSlots(start, end))
    .filter((s) => s.startsAt > new Date() && !s.cancelled)
    .slice(0, 3);
  if (!slots.length) {
    return (
      <section
        id="group-availability"
        className="mx-auto my-12 flex w-[calc(100%-32px)] max-w-[1320px] flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 px-5 py-4 sm:w-[calc(100%-48px)] lg:w-[calc(100%-64px)]"
        aria-label={L("Bu haftanın grup dersleri", "This week’s group lessons")}
      >
        <AvailabilityRefresh />
        <p className="text-sm text-slate-700">
          <span className="font-extrabold text-blue-700">{L("Grup dersleri:", "Group lessons:")}</span>{" "}
          {L("Bu hafta için yeni dersler planlanıyor.", "New lessons are being planned for this week.")}
        </p>
        <Link className="text-sm font-extrabold text-blue-700 hover:underline" href="/group-lessons">
          {L("Tüm haftalık uygunluğu gör →", "See the full weekly schedule →")}
        </Link>
      </section>
    );
  }
  return (
    <section
      id="group-availability"
      className="mx-auto my-16 w-[calc(100%-32px)] max-w-[1320px] overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--canvas)] p-6 sm:w-[calc(100%-48px)] sm:p-10 lg:w-[calc(100%-64px)]"
      aria-labelledby="availability-title"
    >
      <AvailabilityRefresh />
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--accent-strong)]">{L("Bu haftanın programı", "This week’s schedule")}</p>
      </div>
      <h2
        id="availability-title"
        className="mt-4 text-3xl font-semibold tracking-tight text-[color:var(--foreground)] sm:text-4xl"
      >
        {L("Programına uygun bir grup dersi bul", "Find a group lesson that fits your schedule")}
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
        {L("Ders saatini, süresini ve eğitmenini incele; programına uygun grubu seç. Saatler Türkiye saatidir. Katılım, ilgili grup paketine erişim gerektirir.", "Check each lesson’s time, length and teacher, and pick the group that fits your schedule. Times are Turkey time. Joining needs access to the group’s package.")}
      </p>
      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {slots.map((slot) => (
          <SlotCard slot={slot} key={slot.id} locale={locale} />
        ))}
      </div>
      <Link
        className="secondary-button mt-7"
        href="/group-lessons"
      >
        {L("Tüm haftalık uygunluğu gör →", "See the full weekly schedule →")}
      </Link>
    </section>
  );
}
