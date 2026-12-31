import { SAMPLE_CATEGORIES } from "@/modules/catalog/sample-data";
import type {
  FieldChecklistItem,
  VendorApplicationStatus,
} from "@/modules/vendor-onboarding/types";
import { APPLICATION_STATUS_META } from "@/modules/vendor-onboarding/types";
import type { Locale } from "./config";

const APPLICATION_STATUS_FR: Record<
  VendorApplicationStatus,
  { label: string; shortLabel: string; description: string }
> = {
  PENDING: {
    label: "Nouvelle demande (en attente)",
    shortLabel: "Nouveau",
    description: "Demande reçue, la vérification terrain n'a pas encore commencé.",
  },
  IN_REVIEW: {
    label: "En cours de vérification terrain",
    shortLabel: "En révision",
    description: "Contact en cours avec le vendeur pour vérifier les produits et photos.",
  },
  NEEDS_INFO: {
    label: "Informations complémentaires requises",
    shortLabel: "À compléter",
    description: "Photos nettes, prix définitifs ou confirmation du stock manquants.",
  },
  APPROVED: {
    label: "Pré-approuvé",
    shortLabel: "Approuvé",
    description: "Critères essentiels de vérification terrain remplis pour le pilote.",
  },
  REJECTED: {
    label: "Refusé pour le moment",
    shortLabel: "Refusé",
    description: "Ne remplit pas encore les critères de lancement initial.",
  },
};

export function getApplicationStatusMeta(
  status: VendorApplicationStatus,
  locale: Locale
) {
  const base = APPLICATION_STATUS_META[status];
  if (locale !== "fr") return base;
  const fr = APPLICATION_STATUS_FR[status];
  return {
    ...base,
    label: fr.label,
    shortLabel: fr.shortLabel,
    description: fr.description,
  };
}

const MOROCCAN_REGIONS_FR: Record<string, string> = {
  "طنجة تطوان الحسيمة": "Tanger-Tétouan-Al Hoceïma",
  "الشرق": "Oriental",
  "فاس مكناس": "Fès-Meknès",
  "الرباط سلا القنيطرة": "Rabat-Salé-Kénitra",
  "بني ملال خنيفرة": "Béni Mellal-Khénifra",
  "الدار البيضاء سطات": "Casablanca-Settat",
  "مراكش آسفي": "Marrakech-Safi",
  "درعة تافيلالت": "Drâa-Tafilalet",
  "سوس ماسة": "Souss-Massa",
  "كلميم واد نون": "Guelmim-Oued Noun",
  "العيون الساقية الحمراء": "Laâyoune-Sakia El Hamra",
  "الداخلة وادي الذهب": "Dakhla-Oued Ed-Dahab",
};

export function localizeRegion(regionAr: string, locale: Locale): string {
  if (locale !== "fr") return regionAr;
  return MOROCCAN_REGIONS_FR[regionAr] ?? regionAr;
}

const CHECKLIST_FR: Record<
  string,
  { label: string; description: string; phaseNote?: string }
> = {
  "real-available-product": {
    label: "Produit réel et effectivement disponible",
    description:
      "Confirmation que les produits sont prêts à être livrés (pas de simples photos internet ni commandes non confirmées).",
  },
  "clear-final-price": {
    label: "Prix définitif et unité clairement indiqués",
    description:
      "Prix en dirhams marocains avec l'unité exacte (100 ml, 500 g, pièce) et précision sur l'emballage de base.",
  },
  "real-clear-photos": {
    label: "Photos réelles et nettes du produit",
    description:
      "Au moins deux photos prises au téléphone en lumière naturelle, sans filigrane ni image copiée.",
  },
  "whatsapp-24h-response": {
    label: "Numéro WhatsApp réactif sous 24 h",
    description:
      "Test de contact effectué confirmant l'engagement à valider la disponibilité et mettre à jour le stock.",
  },
  "quality-cert-verified": {
    label: "Vérification des allégations qualité ou certifications (si citées)",
    description:
      "Si le vendeur mentionne « bio », ONSSA ou coopérative enregistrée, le justificatif doit être vérifié avant publication.",
    phaseNote: "Obligatoire uniquement si une certification est citée",
  },
  "shipping-commission-agreement": {
    label: "Accord initial documenté sur livraison, commission et retours",
    description:
      "Accord écrit clair (y compris via WhatsApp) précisant qui prend en charge l'expédition, les retours et le règlement COD.",
  },
  "packaging-and-storage": {
    label: "Préparation de l'emballage et de la conservation",
    description:
      "Vérification de la solidité des contenants (verre, alimentaire) pour éviter toute casse lors du transport inter-villes.",
    phaseNote: "Recommandé pour produits alimentaires et fragiles",
  },
};

export function localizeChecklistItem(
  item: FieldChecklistItem,
  locale: Locale
): FieldChecklistItem {
  if (locale !== "fr") return item;
  const fr = CHECKLIST_FR[item.id];
  if (!fr) return item;
  return {
    ...item,
    label: fr.label,
    description: fr.description,
    phaseNote: fr.phaseNote ?? item.phaseNote,
  };
}

export function localizeCategoryBySlug(
  slug: string,
  fallback: string,
  locale: Locale
): string {
  const cat = SAMPLE_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return fallback;
  return locale === "fr" ? cat.nameFr : cat.nameAr;
}
