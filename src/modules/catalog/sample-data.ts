import type { Category, Product, Store } from "./types";

/**
 * بيانات تجريبية للعرض فقط (Demo / Sample Catalog).
 * ستُستبدل ببيانات حقيقية من PostgreSQL + Prisma بعد ربط قاعدة البيانات وإدخال أول تعاونيات.
 */
export const SAMPLE_CATEGORIES: Category[] = [
  {
    slug: "natural-oils",
    nameAr: "زيوت ومستحضرات طبيعية",
    nameFr: "Huiles & soins naturels",
    description: "منتجات التعاونيات الفلاحية والنسائية من شجرة الأركان والنباتات العطرية.",
  },
  {
    slug: "ceramics",
    nameAr: "فخار وخزف تقليدي",
    nameFr: "Céramique artisanale",
    description: "قطع مصنوعة ومطلية يدوياً بألوان هادئة مستوحاة من التراث المغربي.",
  },
  {
    slug: "textiles",
    nameAr: "نسيج وزرابي الصوف",
    nameFr: "Tissage & tapis",
    description: "منسوجات يدوية من الصوف الطبيعي بأنماط هندسية بسيطة وعصرية.",
  },
  {
    slug: "pantry",
    nameAr: "منتوجات مجالية",
    nameFr: "Terroir & épicerie",
    description: "عسل جبلي، زعفران ومنتوجات طبيعية مباشرة من المنتجين المحليين.",
  },
  {
    slug: "leather",
    nameAr: "مصنوعات جلدية",
    nameFr: "Maroquinerie",
    description: "قطع جلدية مدبوغة ومخيطة يدوياً بعناية.",
  },
];

export const SAMPLE_STORES: Store[] = [
  {
    slug: "atlas-argan-demo",
    name: "تعاونية نور سوس (نموذج عرض)",
    kind: "COOPERATIVE",
    city: "تارودانت",
    region: "سوس ماسة",
    foundedNote: "ملف تعريفي تجريبي — لا يمثل تعاونية متعاقدة بعد",
    story:
      "مثال لكيف ستعرض كل تعاونية نسائية قصتها، ومنطقتها، ومراحل عصر زيت الأركان البارد، وروابط منتجاتها مباشرة للعميل.",
    craftMethod: "عصر يدوي وعلى البارد دون إضافات صناعية.",
    isDemo: true,
  },
  {
    slug: "fez-clay-demo",
    name: "ورشة طين فاس (نموذج عرض)",
    kind: "ARTISAN",
    city: "فاس",
    region: "فاس مكناس",
    foundedNote: "ملف تعريفي تجريبي — لا يمثل ورشة متعاقدة بعد",
    story:
      "نموذج لصفحة حرفي في صناعة الفخار والزخرفة اليدوية، يوضّح للعميل طريقة التشكيل والحرق والعناية بكل قطعة قبل الشراء.",
    craftMethod: "تشكيل على الدولاب التقليدي ورسم يدوي بفرشاة دقيقة.",
    isDemo: true,
  },
  {
    slug: "atlas-weave-demo",
    name: "تعاونية نسيج الأطلس (نموذج عرض)",
    kind: "COOPERATIVE",
    city: "خنيفرة",
    region: "بني ملال خنيفرة",
    foundedNote: "ملف تعريفي تجريبي — لا يمثل تعاونية متعاقدة بعد",
    story:
      "مثال لملف تعاونية متخصصة في الزربية المغربية البسيطة بالصوف الطبيعي غير المصبوغ، موجهة للبيوت العصرية والسياح.",
    craftMethod: "غزل وحياكة يدوية على المنسج التقليدي.",
    isDemo: true,
  },
  {
    slug: "high-atlas-honey-demo",
    name: "تعاونية جبال الأطلس (نموذج عرض)",
    kind: "COOPERATIVE",
    city: "تاليوين",
    region: "سوس ماسة",
    foundedNote: "ملف تعريفي تجريبي — لا يمثل تعاونية متعاقدة بعد",
    story:
      "نموذج لعرض منتوجات مجالية مثل العسل الجبلي والزعفران مع توثيق موسم الحصاد وطريقة الحفظ والشهادات عند التحقق منها.",
    craftMethod: "جمع موسمي تقليدي وتعبئة في عبوات زجاجية محكمة.",
    isDemo: true,
  },
];

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "demo-argan-100ml",
    slug: "pure-argan-oil-demo",
    title: "زيت أركان تجميلي نقي",
    shortSubtitle: "عصر بارد · عبوة زجاجية داكنة",
    description:
      "منتج تجريبي لعرض تجربة الشراء في Rawnis30. يوضّح هذا القالب كيف يطّلع العميل على السعر، السعة، المصدر الجغرافي، وقصة التعاونية قبل تأكيد الطلب.",
    originNote: "إقليم تارودانت — سوس ماسة",
    priceMad: 165,
    unitLabel: "100 مل",
    stock: 14,
    categorySlug: "natural-oils",
    storeSlug: "atlas-argan-demo",
    imageUrl: "/images/argan-oil.jpg",
    imageAlt: "زجاجة داكنة من زيت الأركان المغربي الطبيعي بجانب حبات أركان على حجر دافئ",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-ceramic-set",
    slug: "fez-ceramic-bowl-set-demo",
    title: "طقم زبدية وصحن خزف فاسي",
    shortSubtitle: "رسم يدوي هادئ بلون الطين والزيتون",
    description:
      "قطعة فخارية تجريبية مصممة لإبراز أسلوب العرض البصري الهادئ في المنصة. ستُضاف لاحقاً صور من زوايا متعددة ومقاسات دقيقة لكل ورشة.",
    originNote: "مدينة فاس — فاس مكناس",
    priceMad: 220,
    unitLabel: "طقم من قطعتين",
    stock: 8,
    categorySlug: "ceramics",
    storeSlug: "fez-clay-demo",
    imageUrl: "/images/fez-ceramic.jpg",
    imageAlt: "زبدية وصحن من الخزف الفاسي اليدوي باللون العاجي وزخرفة ترابية دقيقة",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-berber-runner",
    slug: "handwoven-wool-runner-demo",
    title: "زربية صوف طبيعي منسوجة يدوياً",
    shortSubtitle: "لون عاجي طبيعي بنقوش هندسية بسيطة",
    description:
      "نموذج عرض لمنتجات النسيج التقليدي عالية القيمة، مع إمكانية إضافة مدة الصنع والمقاس وطلب تخصيص المقاسات في المراحل القادمة.",
    originNote: "أطلس خنيفرة — بني ملال خنيفرة",
    priceMad: 1150,
    unitLabel: "120 × 70 سم",
    stock: 3,
    categorySlug: "textiles",
    storeSlug: "atlas-weave-demo",
    imageUrl: "/images/berber-rug.jpg",
    imageAlt: "زربية مغربية مطوية من الصوف الطبيعي العاجي بخطوط هندسية بنية وفحمية",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-thyme-honey",
    slug: "mountain-thyme-honey-demo",
    title: "عسل الزعتر الجبلي الطبيعي",
    shortSubtitle: "قطفة موسمية · تعبئة زجاجية",
    description:
      "منتج تجريبي لفئة المنتوجات المجالية. عند التفعيل الفعلي لن تُنشر أي شهادة جودة أو وسم عضوي إلا بعد مراجعة الإدارة والتحقق.",
    originNote: "أعالي سوس — تاليوين",
    priceMad: 240,
    unitLabel: "500 غرام",
    stock: 10,
    categorySlug: "pantry",
    storeSlug: "high-atlas-honey-demo",
    imageUrl: "/images/mountain-honey.jpg",
    imageAlt: "مرطبان زجاجي من عسل الزعتر المغربي الذهبي بجانب ملعقة عسل خشبية وغصن زعتر",
    featured: true,
    isDemo: true,
  },
  {
    id: "demo-leather-pouf",
    slug: "artisan-leather-pouf-demo",
    title: "وسادة أرضية (بوف) جلد طبيعي",
    shortSubtitle: "دباغة وتطريز يدوي بلون الكونياك",
    description:
      "مثال لعرض قطع الديكور الجلدي المصنوعة يدوياً مع إبراز تفاصيل الخياطة وتوضيح ما إذا كانت الوسادة تُشحن محشوة أو فارغة لتقليل كلفة الشحن.",
    originNote: "مدينة فاس — فاس مكناس",
    priceMad: 580,
    unitLabel: "قطعة واحدة (بدون حشو)",
    stock: 5,
    categorySlug: "leather",
    storeSlug: "fez-clay-demo",
    imageUrl: "/images/leather-pouf.jpg",
    imageAlt: "وسادة أرضية مغربية من الجلد الطبيعي المدبوغ بلون بني دافئ مع غرز يدوية",
    featured: true,
    isDemo: true,
  },
];
