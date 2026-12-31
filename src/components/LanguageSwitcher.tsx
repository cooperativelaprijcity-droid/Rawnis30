"use client";

import { Globe } from "lucide-react";
import { useLocale } from "@/modules/i18n/locale-context";

export function LanguageSwitcher() {
  const { t, toggleLocale } = useLocale();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t.header.switchLangAria}
      title={t.header.switchLangAria}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-full border border-sand-200 bg-white px-2.5 text-xs font-bold text-ink transition-colors hover:border-clay hover:text-clay"
    >
      <Globe className="h-3.5 w-3.5 shrink-0 text-clay" />
      <span>{t.header.switchLangLabel}</span>
    </button>
  );
}
