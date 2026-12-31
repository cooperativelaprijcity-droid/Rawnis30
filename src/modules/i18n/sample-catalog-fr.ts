import { SAMPLE_PRODUCTS, SAMPLE_STORES } from "@/modules/catalog/sample-data";
import type { Category, Product, Store } from "@/modules/catalog/types";
import type { CartItem } from "@/modules/cart/cart-context";
import type { Locale } from "./config";

interface StoreFrTranslation {
  name: string;
  city: string;
  region: string;
  foundedNote: string;
  story: string;
  craftMethod: string;
}

interface ProductFrTranslation {
  title: string;
  shortSubtitle: string;
  description: string;
  originNote: string;
  unitLabel: string;
  imageAlt: string;
}

const DEMO_STORES_FR: Record<string, StoreFrTranslation> = {
  "atlas-argan-demo": {
    name: "Coopérative Nour Souss (démo)",
    city: "Taroudant",
    region: "Souss-Massa",
    foundedNote: "Fiche de démonstration — ne représente pas encore une coopérative partenaire",
    story:
      "Exemple de présentation d'une coopérative féminine : son histoire, sa région, les étapes de pression à froid de l'huile d'argan et ses produits.",
    craftMethod: "Pression manuelle à froid sans additifs industriels.",
  },
  "fez-clay-demo": {
    name: "Atelier Argile de Fès (démo)",
    city: "Fès",
    region: "Fès-Meknès",
    foundedNote: "Fiche de démonstration — ne représente pas encore un atelier partenaire",
    story:
      "Modèle de page artisan pour la poterie et la décoration peinte à la main, expliquant le façonnage, la cuisson et l'entretien.",
    craftMethod: "Tournage traditionnel et peinture fine au pinceau.",
  },
  "atlas-weave-demo": {
    name: "Coopérative Tissage de l'Atlas (démo)",
    city: "Khénifra",
    region: "Béni Mellal-Khénifra",
    foundedNote: "Fiche de démonstration — ne représente pas encore une coopérative partenaire",
    story:
      "Exemple de coopérative spécialisée dans les tapis marocains minimalistes en laine naturelle non teinte.",
    craftMethod: "Filage et tissage à la main sur métier traditionnel.",
  },
  "high-atlas-honey-demo": {
    name: "Coopérative Montagnes de l'Atlas (démo)",
    city: "Taliouine",
    region: "Souss-Massa",
    foundedNote: "Fiche de démonstration — ne représente pas encore une coopérative partenaire",
    story:
      "Exemple de produits de terroir (miel de montagne, safran) avec traçabilité de récolte et conservation.",
    craftMethod: "Récolte saisonnière traditionnelle et mise en pot en verre.",
  },
};

const DEMO_PRODUCTS_FR: Record<string, ProductFrTranslation> = {
  "pure-argan-oil-demo": {
    title: "Huile d'argan cosmétique pure",
    shortSubtitle: "Pression à froid · flacon en verre ambré",
    description:
      "Produit de démonstration illustrant l'expérience d'achat sur Rawnis30 : prix, contenance, origine géographique et histoire de la coopérative.",
    originNote: "Province de Taroudant — Souss-Massa",
    unitLabel: "100 ml",
    imageAlt: "Flacon ambré d'huile d'argan naturelle marocaine avec noix d'argan",
  },
  "fez-ceramic-bowl-set-demo": {
    title: "Duo bol et assiette en céramique de Fès",
    shortSubtitle: "Peint à la main aux tons terre et olive",
    description:
      "Pièce artisanale de démonstration mettant en valeur la présentation visuelle épurée de la plateforme.",
    originNote: "Ville de Fès — Fès-Meknès",
    unitLabel: "Ensemble de 2 pièces",
    imageAlt: "Bol et assiette en céramique artisanale de Fès aux motifs terreux",
  },
  "handwoven-wool-runner-demo": {
    title: "Tapis en laine naturelle tissé main",
    shortSubtitle: "Teinte ivoire naturelle à motifs géométriques",
    description:
      "Exemple d'article de tissage traditionnel haut de gamme, prêt pour des informations de délais et de dimensions sur mesure.",
    originNote: "Atlas de Khénifra — Béni Mellal-Khénifra",
    unitLabel: "120 × 70 cm",
    imageAlt: "Tapis marocain plié en laine naturelle ivoire à motifs géométriques",
  },
  "mountain-thyme-honey-demo": {
    title: "Miel naturel de thym de montagne",
    shortSubtitle: "Récolte saisonnière · pot en verre",
    description:
      "Produit de démonstration pour la catégorie terroir. Aucune certification ne sera affichée sans vérification administrative.",
    originNote: "Haut Souss — Taliouine",
    unitLabel: "500 g",
    imageAlt: "Pot en verre de miel de thym doré avec cuillère en bois et brin de thym",
  },
  "artisan-leather-pouf-demo": {
    title: "Pouf artisanal en cuir naturel",
    shortSubtitle: "Tannage et couture à la main couleur cognac",
    description:
      "Exemple de décoration en cuir fait main précisant la livraison non garnie pour réduire les frais d'expédition.",
    originNote: "Ville de Fès — Fès-Meknès",
    unitLabel: "1 pièce (non garnie)",
    imageAlt: "Pouf marocain en cuir naturel tanné couleur cognac avec coutures manuelles",
  },
};

export function localizeCategory(category: Category, locale: Locale): string {
  return locale === "fr" ? category.nameFr : category.nameAr;
}

export function localizeStore(store: Store, locale: Locale): Store {
  if (locale !== "fr") return store;
  const translated = DEMO_STORES_FR[store.slug];
  if (!translated) return store;
  return { ...store, ...translated };
}

export function localizeProduct(product: Product, locale: Locale): Product {
  if (locale !== "fr") return product;
  const translated = DEMO_PRODUCTS_FR[product.slug];
  if (!translated) return product;
  return { ...product, ...translated };
}

/**
 * ترجمة ثنائية الاتجاه (AR ↔ FR) لعناصر السلة التجريبية المحفوظة في localStorage
 * حتى تتبدل اللغة فوراً عند تغيير لغة الجهاز أو الضغط على زر AR/FR.
 */
export function localizeCartItem(item: CartItem, locale: Locale): CartItem {
  const sampleProduct = SAMPLE_PRODUCTS.find((p) => p.slug === item.slug);
  if (!sampleProduct) return item;

  if (locale === "fr") {
    const frProduct = DEMO_PRODUCTS_FR[sampleProduct.slug];
    const frStore = DEMO_STORES_FR[sampleProduct.storeSlug];
    if (!frProduct) return item;
    return {
      ...item,
      title: frProduct.title,
      unitLabel: frProduct.unitLabel,
      storeName: frStore?.name ?? item.storeName,
    };
  }

  const arStore = SAMPLE_STORES.find((s) => s.slug === sampleProduct.storeSlug);
  return {
    ...item,
    title: sampleProduct.title,
    unitLabel: sampleProduct.unitLabel,
    storeName: arStore?.name ?? item.storeName,
  };
}
