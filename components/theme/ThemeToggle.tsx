"use client";
import { useEffect, useState } from "react";
import { Moon, Sun, SunMoon } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

type Choice = "light" | "dark" | "system";
const LABEL: Record<Choice, string> = { light: "Açık tema", dark: "Koyu (gece) tema", system: "Cihaz ayarı" };
const NEXT: Record<Choice, Choice> = { light: "dark", dark: "system", system: "light" };

function apply(choice: Choice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/** Cycles Açık → Koyu → Cihaz ayarı. The choice is remembered on this device only. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const [choice, setChoice] = useState<Choice | null>(null);

  useEffect(() => {
    let saved: Choice = "system";
    try {
      const v = localStorage.getItem("theme");
      if (v === "light" || v === "dark") saved = v;
    } catch {}
    setChoice(saved); // eslint-disable-line react-hooks/set-state-in-effect -- reading the device-only preference after hydration
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let current: string | null = null;
      try { current = localStorage.getItem("theme"); } catch {}
      if (current !== "light" && current !== "dark") apply("system");
    };
    const sync = (event: Event) => setChoice((event as CustomEvent<Choice>).detail);
    window.addEventListener("netfener-theme", sync);
    mq.addEventListener("change", onChange);
    return () => { window.removeEventListener("netfener-theme", sync); mq.removeEventListener("change", onChange); };
  }, []);

  const current = choice ?? "system";
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : SunMoon;
  const next = NEXT[current];
  const names = { light: "Light", dark: "Dark", system: "Device" };
  return (
    <button
      type="button"
      className={`ghost-button !min-h-10 !px-2.5 ${className}`}
      aria-label={t(locale, `Tema: ${LABEL[current]}. Değiştir: ${LABEL[next]}`, `Theme: ${names[current]}. Switch to ${names[next]}`)}
      title={t(locale, `Tema: ${LABEL[current]}`, `Theme: ${names[current]}`)}
      onClick={() => {
        setChoice(next);
        try {
          if (next === "system") localStorage.removeItem("theme");
          else localStorage.setItem("theme", next);
        } catch {}
        apply(next);
      }}
    >
      <Icon size={19} aria-hidden="true" />
    </button>
  );
}

/**
 * Light / dark / device setting as three buttons, inside the "Görünüm" (Appearance) menu next to
 * the site colours, so the top bar has one appearance button instead of two look-alike icons.
 */
export function ThemeChoices() {
  const locale = useLocale();
  const [choice, setChoice] = useState<Choice>("system");
  useEffect(() => {
    try {
      const v = localStorage.getItem("theme");
      if (v === "light" || v === "dark") setChoice(v); // eslint-disable-line react-hooks/set-state-in-effect -- reading the device-only preference after hydration
    } catch {}
  }, []);
  const options: { id: Choice; label: string; Icon: typeof Sun }[] = [
    { id: "light", label: t(locale, "Açık", "Light"), Icon: Sun },
    { id: "dark", label: t(locale, "Koyu", "Dark"), Icon: Moon },
    { id: "system", label: t(locale, "Cihaz", "Device"), Icon: SunMoon },
  ];
  return (
    <div role="radiogroup" aria-label={t(locale, "Tema", "Theme")} className="grid grid-cols-3 gap-1 rounded-xl bg-[color:var(--canvas)] p-1">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={choice === id}
          onClick={() => {
            setChoice(id);
            try {
              if (id === "system") localStorage.removeItem("theme");
              else localStorage.setItem("theme", id);
            } catch {}
            apply(id);
            window.dispatchEvent(new CustomEvent("netfener-theme", { detail: id }));
          }}
          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] ${choice === id ? "bg-[color:var(--surface)] text-[color:var(--foreground)] shadow-sm" : "text-[color:var(--muted)]"}`}
        >
          <Icon size={14} aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
  );
}
