import { LOCALE_META, type Locale } from "@/modules/i18n/config";

export function formatMad(amount: number, locale: Locale = "ar"): string {
  const meta = LOCALE_META[locale];
  return `${new Intl.NumberFormat("fr-MA", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)} ${meta.currencyLabel}`;
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
