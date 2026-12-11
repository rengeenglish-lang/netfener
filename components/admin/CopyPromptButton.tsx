"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Copies a ready-made Claude prompt to the clipboard. */
export function CopyPromptButton({ text, label = "Prompt'u kopyala", primary = false }: { text: string; label?: string; primary?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={`${primary ? "primary-button" : "secondary-button"} !min-h-10 !py-2 text-sm`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite">{copied ? L("Kopyalandı", "Copied") : label}</span>
    </button>
  );
}
