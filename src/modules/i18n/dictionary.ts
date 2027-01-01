import type { Locale } from "./config";

export interface Dictionary {
  brand: {
    tagline: string;
    homeAriaLabel: string;
  };
  header: {
    products: string;
    cooperatives: string;
    howItWorks: string;
    workWithUs: string;
    joinAsVendor: string;
    admin: string;
    vendorDashboard: string;
    myVendorApplication: string;
    myOrders: string;
    login: string;
    logoutAria: (name: string) => string;
    logoutTitle: (name: string) => string;
    cart: string;
    cartAria: (count: number) => string;
    switchLangAria: string;
    switchLangLabel: string;
  };
  mobileNav: {
    ariaLabel: string;
    home: string;
    products: string;
    cooperatives: string;
    cart: string;
    forVendors: string;
    workWithUs: string;
  };
  footer: {
    description: string;
    mvpBadge: string;
    browseTitle: string;
    products: string;
    cooperatives: string;
    cart: string;
    trackOrders: string;
    vendorsTitle: string;
    workWithUsTitle: string;
    workWithUsLink: string;
    howItWorks: string;
    registerVendor: string;
    vendorDashboard: string;
    adminDashboard: string;
    copyright: (year: number) => string;
    privacyDraft: string;
    termsDraft: string;
    dirBadge: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroBodyPrefix: string;
    heroBodySuffix: string;
    browseSamples: string;
    joinCoop: string;
    heroNote: string;
    heroImageAlt: string;
    coopsTitle: string;
    coopsSubtitle: string;
    submitCoopProfile: string;
    kindCooperative: string;
    kindArtisan: string;
    howTitle: string;
    howSubtitle: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    categoriesAria: string;
    all: (count: number) => string;
    noResults: string;
    showAll: string;
    ctaTitle: string;
    ctaBody: string;
    ctaLink: string;
  };
  product: {
    demoBadge: string;
    demoDetailBadge: string;
    addCompact: string;
    addedCompact: string;
    addPrimary: string;
    addedPrimary: string;
    addAria: (title: string) => string;
    backToMarket: string;
    demoStock: (stock: number) => string;
    shareWhatsApp: string;
    whatsappInquiry: (title: string, price: string) => string;
    kindCooperative: string;
    kindArtisan: string;
  };
  store: {
    backToCoops: string;
    kindCooperative: string;
    kindArtisan: string;
    storyTitle: string;
    craftMethodTitle: string;
    productsCount: (count: number) => string;
  };
  cart: {
    emptyTitle: string;
    emptySubtitle: string;
    backToProducts: string;
    title: string;
    clearCart: string;
    serverCheckPrefix: string;
    serverCheckSuffix: string;
    removeItemAria: (title: string) => string;
    decreaseQtyAria: string;
    increaseQtyAria: string;
    summaryTitle: string;
    subtotalLabel: string;
    shippingLabel: string;
    shippingConfirmedByCity: string;
    fullNamePlaceholder: string;
    phonePlaceholder: string;
    cityPlaceholder: string;
    addressPlaceholder: string;
    notesPlaceholder: string;
    submitting: string;
    confirmOrderCod: string;
    prepareWhatsAppDraft: string;
    dbUnavailableNotice: string;
    networkErrorNotice: string;
    genericError: string;
    confirmedTitle: string;
    confirmedSubtitlePrefix: string;
    confirmedSubtitleMiddle: string;
    orderNumberLabel: string;
    shareOrderNumberWhatsApp: string;
    whatsappNewOrderHeader: string;
    whatsappSubtotal: (total: string) => string;
    whatsappName: (v: string) => string;
    whatsappCity: (v: string) => string;
    whatsappAddress: (v: string) => string;
    whatsappPhone: (v: string) => string;
    whatsappNotes: (v: string) => string;
    whatsappRegisteredHeader: (orderNumber: string) => string;
    whatsappConfirmedSubtotal: (total: string) => string;
  };
  orders: {
    backHome: string;
    title: string;
    subtitle: string;
    loading: string;
    dbUnavailablePrefix: string;
    dbUnavailableMiddle: string;
    cartLink: string;
    loginRequiredTitle: string;
    loginRequiredBody: string;
    loginButton: string;
    errorText: string;
    emptyText: string;
    browseProducts: string;
    subtotalBeforeShipping: string;
    followWhatsApp: string;
    whatsappFollowText: (orderNumber: string, statusLabel: string, total: string) => string;
  };
  login: {
    badge: string;
    title: string;
    subtitlePrefix: string;
    subtitleSuffix: string;
    tabLogin: string;
    tabRegister: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    phoneLabel: string;
    passwordLabel: string;
    passwordPlaceholderRegister: string;
    passwordPlaceholderLogin: string;
    submitting: string;
    submitLogin: string;
    submitRegister: string;
    successLogin: string;
    successRegister: string;
    genericError: string;
    networkError: string;
    demoFallbackPrefix: string;
    demoFallbackMiddle: string;
    vendorFormLink: string;
    orWord: string;
    adminPreviewLink: string;
  };
  workWithUs: {
    backHome: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    coopTitle: string;
    coopDesc: string;
    coopAction: string;
    artisanTitle: string;
    artisanDesc: string;
    artisanAction: string;
    serviceTitle: string;
    serviceBadge: string;
    serviceDesc: string;
    serviceExamples: string;
    serviceNote: string;
    statusActiveBadge: string;
    vendorDashboardHint: string;
    vendorDashboardLink: string;
  };
  notFound: {
    title: string;
    body: string;
    backHome: string;
  };
}

export const DICTIONARY: Record<Locale, Dictionary> = {
  ar: {
    brand: {
      tagline: "تعاونيات وصناعة تقليدية",
      homeAriaLabel: "Rawnis30 الرئيسية",
    },
    header: {
      products: "المنتجات",
      cooperatives: "التعاونيات والحرفيون",
      howItWorks: "كيف يعمل الطلب؟",
      workWithUs: "اعمل معنا",
      joinAsVendor: "انضم كبائع",
      admin: "الإدارة",
      vendorDashboard: "لوحة البائع",
      myVendorApplication: "طلبي كبائع",
      myOrders: "طلباتي",
      login: "تسجيل الدخول",
      logoutAria: (name) => `تسجيل الخروج (${name})`,
      logoutTitle: (name) => `خروج (${name})`,
      cart: "السلة",
      cartAria: (count) =>
        count === 0
          ? "سلة المشتريات (فارغة)"
          : count === 1
            ? "سلة المشتريات (منتج واحد)"
            : count === 2
              ? "سلة المشتريات (منتجان)"
              : `سلة المشتريات (${count} منتجات)`,
      switchLangAria: "تبديل اللغة إلى الفرنسية",
      switchLangLabel: "FR",
    },
    mobileNav: {
      ariaLabel: "التنقل السفلي للهاتف",
      home: "الرئيسية",
      products: "المنتجات",
      cooperatives: "التعاونيات",
      cart: "السلة",
      forVendors: "للبائعين",
      workWithUs: "اعمل معنا",
    },
    footer: {
      description:
        "منصة رقمية مغربية مستقلة لربط التعاونيات والحرفيين والمنتجين المحليين بالعملاء داخل المغرب وخارجه.",
      mvpBadge:
        "نسخة أولية (المرحلة 1): المنتجات والأسعار المعروضة هي نماذج تجريبية للعرض فقط.",
      browseTitle: "تصفح",
      products: "المنتجات",
      cooperatives: "التعاونيات",
      cart: "سلة المشتريات",
      trackOrders: "متابعة طلباتي",
      vendorsTitle: "للبائعين",
      workWithUsTitle: "الشراكات",
      workWithUsLink: "اعمل معنا",
      howItWorks: "كيف يعمل الطلب؟",
      registerVendor: "تسجيل تعاونية أو حرفي",
      vendorDashboard: "لوحة البائع",
      adminDashboard: "لوحة الإدارة",
      copyright: (year) => `© ${year} Rawnis30 — مشروع في مرحلة التأسيس.`,
      privacyDraft: "سياسة الخصوصية (مسودة)",
      termsDraft: "شروط الاستخدام (مسودة)",
      dirBadge: "Mobile-First · العربية (RTL)",
    },
    home: {
      heroEyebrow: "منصة التعاونيات والصناعة التقليدية المغربية",
      heroTitle: "منتجات مغربية أصيلة، مباشرة من صُنّاعها إلى بيتك.",
      heroBodyPrefix: "تجمع",
      heroBodySuffix:
        "التعاونيات والحرفيين والمنتجين المحليين في مساحة رقمية واحدة واضحة وسهلة من الهاتف — بقصة كل منتج ومصدره الحقيقي.",
      browseSamples: "تصفح النماذج",
      joinCoop: "انضم كتعاونية أو حرفي",
      heroNote:
        "المرحلة 1 (نسخة تجريبية للعرض): الطلبات والدفع عبر الاستلام (COD) بعد إطلاق أول تعاونيات فعلية.",
      heroImageAlt:
        "بانر Rawnis30 الرسمي يضم خريطة المغرب بالأحمر والأخضر والكرة الأرضية وأيقونات السوق والتعاون والانتشار العالمي والنمو",
      coopsTitle: "التعاونيات والحرفيون",
      coopsSubtitle: "كل بائع يملك صفحة تعريفية تحكي قصة الإنتاج والمنطقة الجغرافية.",
      submitCoopProfile: "قدّم ملف تعاونيتك ←",
      kindCooperative: "تعاونية",
      kindArtisan: "حرفي / ورشة",
      howTitle: "كيف يعمل الطلب في النسخة الأولى؟",
      howSubtitle: "بساطة ووضوح كاملان في البداية قبل إضافة الدفع الإلكتروني والشحن الآلي.",
      step1Title: "1. اختر المنتج وتأكد منه",
      step1Body:
        "أضف ما يعجبك إلى السلة أو شارك الرابط عبر واتساب، مع عرض السعر والمنطقة وطريقة الصنع بوضوح.",
      step2Title: "2. تأكيد مباشر مع البائع",
      step2Body:
        "يُراجع الطلب يدوياً للتأكد من توفر الكمية وتكلفة التوصيل لمدينتك قبل الشحن.",
      step3Title: "3. الدفع عند الاستلام",
      step3Body:
        "في المرحلة الأولى نعتمد الدفع عند الاستلام (COD) لبناء الثقة بين العميل والتعاونية.",
    },
    catalog: {
      title: "نماذج من السوق",
      subtitle:
        "تصفح المنتجات حسب الفئة أو ابحث بالاسم والمدينة — عرض تجريبي قبل ربط التعاونيات الفعلية.",
      searchPlaceholder: "ابحث: أركان، فاس، عسل...",
      searchAria: "ابحث في المنتجات",
      clearSearchAria: "مسح البحث",
      categoriesAria: "تصنيفات المنتجات",
      all: (count) => `الكل (${count})`,
      noResults: "لا توجد نتائج مطابقة لبحثك حالياً.",
      showAll: "إظهار جميع المنتجات",
      ctaTitle: "أضف منتج تعاونيتك أو ورشتك",
      ctaBody:
        "نبحث عن أول 5 إلى 10 تعاونيات وحرفيين لاختبار النسخة الأولى مجـاناً (دون اشتراك شهري).",
      ctaLink: "تعرّف على طريقة الانضمام",
    },
    product: {
      demoBadge: "نموذج عرض",
      demoDetailBadge: "نموذج عرض تجريبي",
      addCompact: "أضف",
      addedCompact: "أُضيف",
      addPrimary: "أضف إلى السلة",
      addedPrimary: "تمت الإضافة إلى السلة",
      addAria: (title) => `أضف ${title} إلى السلة`,
      backToMarket: "العودة إلى السوق",
      demoStock: (stock) => `متوفر تجريبياً: ${stock}`,
      shareWhatsApp: "مشاركة عبر واتساب",
      whatsappInquiry: (title, price) =>
        `مرحباً، أود الاستفسار عن منتج "${title}" (${price}) على منصة Rawnis30.`,
      kindCooperative: "تعاونية",
      kindArtisan: "حرفي / ورشة",
    },
    store: {
      backToCoops: "كل التعاونيات والحرفيين",
      kindCooperative: "تعاونية",
      kindArtisan: "حرفي / ورشة",
      storyTitle: "قصة المتجر / التعاونية",
      craftMethodTitle: "طريقة الإنتاج",
      productsCount: (count) => `المنتجات (${count})`,
    },
    cart: {
      emptyTitle: "سلة المشتريات فارغة",
      emptySubtitle: "اختر أحد منتجات التعاونيات والصناعة التقليدية لتجربة مسار الطلب.",
      backToProducts: "العودة إلى المنتجات",
      title: "سلة المشتريات",
      clearCart: "تفريغ السلة",
      serverCheckPrefix: "يتم التحقق من الأسعار والمخزون في الخادم (",
      serverCheckSuffix:
        ") عند ربط قاعدة البيانات. في وضع العرض التجريبي يمكنك أيضاً تجهيز مسودة الطلب عبر واتساب.",
      removeItemAria: (title) => `حذف ${title}`,
      decreaseQtyAria: "إنقاص الكمية",
      increaseQtyAria: "زيادة الكمية",
      summaryTitle: "ملخص الطلب",
      subtotalLabel: "مجموع المنتجات",
      shippingLabel: "رسوم الشحن",
      shippingConfirmedByCity: "تُؤكد حسب المدينة",
      fullNamePlaceholder: "الاسم الكامل *",
      phonePlaceholder: "06 00 00 00 00 *",
      cityPlaceholder: "المدينة (مثلاً: مراكش، الدار البيضاء) *",
      addressPlaceholder: "عنوان التوصيل (الحي / الشارع) *",
      notesPlaceholder: "ملاحظات إضافية للتوصيل (اختياري)",
      submitting: "جاري تسجيل الطلب...",
      confirmOrderCod: "تأكيد الطلب (الدفع عند الاستلام)",
      prepareWhatsAppDraft: "تجهيز مسودة الطلب عبر واتساب",
      dbUnavailableNotice:
        "قاعدة البيانات PostgreSQL غير مربوطة بعد (وضع العرض التجريبي). يمكنك حالياً إرسال مسودة الطلب عبر واتساب أدناه.",
      networkErrorNotice:
        "تعذر الاتصال بالخادم حالياً. يمكنك استخدام زر مسودة الطلب عبر واتساب.",
      genericError: "تعذر تسجيل الطلب. المرجو التحقق من البيانات والمحاولة مجدداً.",
      confirmedTitle: "تم تسجيل طلبك بنجاح",
      confirmedSubtitlePrefix: "الدفع عند الاستلام (",
      confirmedSubtitleMiddle:
        ") — سيتواصل معك فريق Rawnis30 لتأكيد التوصيل ومصاريف الشحن إلى",
      orderNumberLabel: "رقم الطلب",
      shareOrderNumberWhatsApp: "مشاركة رقم الطلب عبر واتساب",
      whatsappNewOrderHeader: "طلب جديد عبر Rawnis30 (الدفع عند الاستلام COD):",
      whatsappSubtotal: (total) => `المجموع التقديري للمنتجات: ${total} (لا يشمل التوصيل)`,
      whatsappName: (v) => `الاسم: ${v}`,
      whatsappCity: (v) => `المدينة: ${v}`,
      whatsappAddress: (v) => `العنوان: ${v}`,
      whatsappPhone: (v) => `الهاتف: ${v}`,
      whatsappNotes: (v) => `ملاحظات: ${v}`,
      whatsappRegisteredHeader: (orderNumber) =>
        `تم تسجيل طلبي على Rawnis30 (COD) — رقم الطلب: ${orderNumber}`,
      whatsappConfirmedSubtotal: (total) => `مجموع المنتجات المؤكد: ${total} (قبل التوصيل)`,
    },
    orders: {
      backHome: "العودة إلى الرئيسية",
      title: "طلباتي",
      subtitle: "عرض الطلبات المرتبطة بحسابك وحالة تأكيدها وتجهيزها وشحنها.",
      loading: "جاري تحميل طلباتك...",
      dbUnavailablePrefix: "سجل الطلبات يتطلب ربط قاعدة البيانات الحية (",
      dbUnavailableMiddle: "). حالياً يمكنك متابعة مسودات الطلب عبر واتساب من صفحة",
      cartLink: "السلة",
      loginRequiredTitle: "تسجيل الدخول مطلوب",
      loginRequiredBody: "سجّل دخولك لمتابعة حالة طلباتك المسجّلة بحسابك على Rawnis30.",
      loginButton: "تسجيل الدخول",
      errorText: "تعذر قراءة قائمة طلباتك حالياً. حاول مرة أخرى لاحقاً.",
      emptyText: "لا توجد طلبات مسجلة بحسابك حتى الآن.",
      browseProducts: "تصفح المنتجات",
      subtotalBeforeShipping: "مجموع المنتجات (قبل تأكيد الشحن):",
      followWhatsApp: "متابعة عبر واتساب",
      whatsappFollowText: (orderNumber, statusLabel, total) =>
        `متابعة طلبي على Rawnis30 — رقم الطلب: ${orderNumber} (${statusLabel}) — المجموع: ${total}`,
    },
    login: {
      badge: "جلسة محمية (HttpOnly Cookie + scrypt)",
      title: "حساب Rawnis30",
      subtitlePrefix:
        "سجّل دخولك لإرسال طلب انضمام بائع أو متابعة طلباتك. تفعيل الصلاحيات يتم دائماً في الخادم (",
      subtitleSuffix: ").",
      tabLogin: "تسجيل الدخول",
      tabRegister: "حساب جديد",
      nameLabel: "الاسم الكامل",
      namePlaceholder: "مثال: أمينة الإدريسي",
      emailLabel: "البريد الإلكتروني",
      phoneLabel: "رقم الهاتف (اختياري)",
      passwordLabel: "كلمة المرور",
      passwordPlaceholderRegister: "8 أحرف على الأقل",
      passwordPlaceholderLogin: "أدخل كلمة المرور",
      submitting: "جاري المعالجة...",
      submitLogin: "دخول",
      submitRegister: "إنشاء حساب",
      successLogin: "تم تسجيل الدخول بنجاح.",
      successRegister: "تم إنشاء حسابك بنجاح وتسجيل الدخول.",
      genericError: "تعذر إتمام العملية. المرجو التحقق من البيانات.",
      networkError: "تعذر الاتصال بالخادم. تأكد من اتصالك وحاول مجدداً.",
      demoFallbackPrefix: "عند عدم ربط",
      demoFallbackMiddle: "بعد، يمكنك متابعة تجربة الواجهة عبر",
      vendorFormLink: "نموذج البائع",
      orWord: "أو",
      adminPreviewLink: "لوحة المراجعة",
    },
    workWithUs: {
      backHome: "العودة إلى المتجر",
      eyebrow: "شراكات Rawnis30",
      title: "اعمل معنا",
      subtitle:
        "اختر طريقة التعاون التي تناسب نشاطك. نركّز في المرحلة الأولى على منتجات التعاونيات والحرفيين مع التهيؤ لاستقبال مزودي الخدمات في المرحلة 3.",
      coopTitle: "تعاونية",
      coopDesc:
        "للتعاونيات الفلاحية أو النسائية أو الحرفية الراغبة في عرض منتجاتها والوصول إلى عملاء جدد داخل المغرب.",
      coopAction: "قدّم طلب تعاونية",
      artisanTitle: "حرفي أو منتج مستقل",
      artisanDesc:
        "للصنّاع التقليديين والمنتجين المحليين الذين يملكون منتجات جاهزة وصوراً واضحة وواتساب لتأكيد الطلبات.",
      artisanAction: "قدّم طلب حرفي",
      serviceTitle: "مقدّم خدمة",
      serviceBadge: "قريباً — المرحلة 3",
      serviceDesc:
        "نخطط لاحقاً لإضافة سوق للخدمات والسياحة ضمن منظومة Rawnis30.",
      serviceExamples: "أمثلة: التوصيل المحلي، التصوير، التغليف، الإرشاد السياحي، أو الضيافة.",
      serviceNote:
        "ملاحظة: نموذج استقبال طلبات الخدمات غير مربوط بقاعدة البيانات بعد (تطبيقاً للخيار أ وADR-001)؛ سيُفعّل في مرحلة لاحقة دون أي اشتراك مدفوع الآن.",
      statusActiveBadge: "متاح الآن",
      vendorDashboardHint: "هل لديك طلب معتمد أو حساب بائع مسبقاً؟",
      vendorDashboardLink: "افتح لوحة البائع",
    },
    notFound: {
      title: "الصفحة غير موجودة",
      body: "الرابط الذي تحاول فتحه غير متوفر حالياً.",
      backHome: "العودة إلى الرئيسية",
    },
  },
  fr: {
    brand: {
      tagline: "Coopératives & artisanat",
      homeAriaLabel: "Rawnis30 Accueil",
    },
    header: {
      products: "Produits",
      cooperatives: "Coopératives & artisans",
      howItWorks: "Comment commander ?",
      workWithUs: "Travailler avec nous",
      joinAsVendor: "Devenir vendeur",
      admin: "Admin",
      vendorDashboard: "Espace vendeur",
      myVendorApplication: "Ma demande",
      myOrders: "Mes commandes",
      login: "Se connecter",
      logoutAria: (name) => `Se déconnecter (${name})`,
      logoutTitle: (name) => `Déconnexion (${name})`,
      cart: "Panier",
      cartAria: (count) =>
        count === 0
          ? "Panier (vide)"
          : count === 1
            ? "Panier (1 article)"
            : `Panier (${count} articles)`,
      switchLangAria: "Passer la langue en arabe",
      switchLangLabel: "عربي",
    },
    mobileNav: {
      ariaLabel: "Navigation mobile inférieure",
      home: "Accueil",
      products: "Produits",
      cooperatives: "Coopératives",
      cart: "Panier",
      forVendors: "Vendeurs",
      workWithUs: "Partenaires",
    },
    footer: {
      description:
        "Plateforme numérique marocaine indépendante reliant les coopératives, artisans et producteurs locaux aux clients au Maroc et à l'étranger.",
      mvpBadge:
        "Version initiale (Phase 1) : les produits et prix affichés sont des exemples de démonstration uniquement.",
      browseTitle: "Explorer",
      products: "Produits",
      cooperatives: "Coopératives",
      cart: "Panier",
      trackOrders: "Suivre mes commandes",
      vendorsTitle: "Pour les vendeurs",
      workWithUsTitle: "Partenariats",
      workWithUsLink: "Travailler avec nous",
      howItWorks: "Comment commander ?",
      registerVendor: "Inscrire une coopérative ou un artisan",
      vendorDashboard: "Tableau vendeur",
      adminDashboard: "Tableau admin",
      copyright: (year) => `© ${year} Rawnis30 — Projet en phase de lancement.`,
      privacyDraft: "Politique de confidentialité (brouillon)",
      termsDraft: "Conditions d'utilisation (brouillon)",
      dirBadge: "Mobile-First · Français (LTR)",
    },
    home: {
      heroEyebrow: "Plateforme des coopératives et de l'artisanat marocain",
      heroTitle: "Des produits marocains authentiques, directement chez vous.",
      heroBodyPrefix: "",
      heroBodySuffix:
        "réunit les coopératives, artisans et producteurs locaux dans un espace clair pensé pour mobile — avec l'histoire et l'origine de chaque produit.",
      browseSamples: "Parcourir les exemples",
      joinCoop: "Rejoindre comme coopérative",
      heroNote:
        "Phase 1 (démonstration) : les commandes sont confirmées manuellement avec paiement à la livraison (COD).",
      heroImageAlt:
        "Bannière officielle Rawnis30 avec la carte du Maroc en rouge et vert, un globe terrestre et les icônes Marketplace, Coopération, Portée mondiale et Croissance",
      coopsTitle: "Coopératives & artisans",
      coopsSubtitle: "Chaque vendeur dispose d'une page dédiée présentant son histoire et sa région.",
      submitCoopProfile: "Proposer votre coopérative →",
      kindCooperative: "Coopérative",
      kindArtisan: "Artisan / Atelier",
      howTitle: "Comment fonctionne la commande ?",
      howSubtitle: "Simple et transparent avant l'ajout du paiement en ligne et de la livraison automatisée.",
      step1Title: "1. Choisissez votre produit",
      step1Body:
        "Ajoutez vos coups de cœur au panier ou partagez le lien sur WhatsApp avec le prix, l'origine et le savoir-faire.",
      step2Title: "2. Confirmation directe",
      step2Body:
        "La commande est vérifiée manuellement pour confirmer le stock et les frais de livraison vers votre ville.",
      step3Title: "3. Paiement à la livraison",
      step3Body:
        "En phase 1, nous privilégions le paiement à la livraison (COD) pour bâtir la confiance.",
    },
    catalog: {
      title: "Exemples du marché",
      subtitle:
        "Filtrez par catégorie ou recherchez par nom et ville — catalogue de démonstration.",
      searchPlaceholder: "Rechercher : argan, Fès, miel...",
      searchAria: "Rechercher des produits",
      clearSearchAria: "Effacer la recherche",
      categoriesAria: "Catégories de produits",
      all: (count) => `Tout (${count})`,
      noResults: "Aucun résultat ne correspond à votre recherche.",
      showAll: "Afficher tous les produits",
      ctaTitle: "Ajoutez votre coopérative ou atelier",
      ctaBody:
        "Nous recherchons nos 5 à 10 premières coopératives et artisans pour tester la version 1 gratuitement.",
      ctaLink: "Découvrir comment rejoindre",
    },
    product: {
      demoBadge: "Démo",
      demoDetailBadge: "Exemple de démonstration",
      addCompact: "Ajouter",
      addedCompact: "Ajouté",
      addPrimary: "Ajouter au panier",
      addedPrimary: "Ajouté au panier",
      addAria: (title) => `Ajouter ${title} au panier`,
      backToMarket: "Retour au catalogue",
      demoStock: (stock) => `Stock démo : ${stock}`,
      shareWhatsApp: "Partager sur WhatsApp",
      whatsappInquiry: (title, price) =>
        `Bonjour, je souhaite des informations sur le produit "${title}" (${price}) sur Rawnis30.`,
      kindCooperative: "Coopérative",
      kindArtisan: "Artisan / Atelier",
    },
    store: {
      backToCoops: "Toutes les coopératives & artisans",
      kindCooperative: "Coopérative",
      kindArtisan: "Artisan / Atelier",
      storyTitle: "Histoire de la coopérative / boutique",
      craftMethodTitle: "Méthode de fabrication",
      productsCount: (count) => `Produits (${count})`,
    },
    cart: {
      emptyTitle: "Votre panier est vide",
      emptySubtitle:
        "Sélectionnez un produit de coopérative ou d'artisanat pour tester le parcours de commande.",
      backToProducts: "Retour aux produits",
      title: "Panier",
      clearCart: "Vider le panier",
      serverCheckPrefix: "Les prix et stocks sont vérifiés côté serveur (",
      serverCheckSuffix:
        ") une fois la base de données connectée. En mode démo, vous pouvez préparer un brouillon via WhatsApp.",
      removeItemAria: (title) => `Supprimer ${title}`,
      decreaseQtyAria: "Diminuer la quantité",
      increaseQtyAria: "Augmenter la quantité",
      summaryTitle: "Résumé de la commande",
      subtotalLabel: "Sous-total produits",
      shippingLabel: "Livraison",
      shippingConfirmedByCity: "Confirmée selon la ville",
      fullNamePlaceholder: "Nom complet *",
      phonePlaceholder: "06 00 00 00 00 *",
      cityPlaceholder: "Ville (ex. : Marrakech, Casablanca) *",
      addressPlaceholder: "Adresse de livraison (quartier / rue) *",
      notesPlaceholder: "Notes complémentaires (optionnel)",
      submitting: "Enregistrement en cours...",
      confirmOrderCod: "Confirmer la commande (paiement à la livraison)",
      prepareWhatsAppDraft: "Préparer le brouillon sur WhatsApp",
      dbUnavailableNotice:
        "La base de données PostgreSQL n'est pas encore connectée (mode démo). Vous pouvez envoyer votre brouillon via WhatsApp ci-dessous.",
      networkErrorNotice:
        "Impossible de joindre le serveur actuellement. Utilisez le bouton WhatsApp.",
      genericError:
        "Impossible d'enregistrer la commande. Veuillez vérifier vos informations.",
      confirmedTitle: "Commande enregistrée avec succès",
      confirmedSubtitlePrefix: "Paiement à la livraison (",
      confirmedSubtitleMiddle:
        ") — l'équipe Rawnis30 vous contactera pour confirmer la livraison vers",
      orderNumberLabel: "Numéro de commande",
      shareOrderNumberWhatsApp: "Partager le numéro sur WhatsApp",
      whatsappNewOrderHeader: "Nouvelle commande Rawnis30 (paiement à la livraison COD) :",
      whatsappSubtotal: (total) => `Sous-total estimé : ${total} (hors livraison)`,
      whatsappName: (v) => `Nom : ${v}`,
      whatsappCity: (v) => `Ville : ${v}`,
      whatsappAddress: (v) => `Adresse : ${v}`,
      whatsappPhone: (v) => `Téléphone : ${v}`,
      whatsappNotes: (v) => `Notes : ${v}`,
      whatsappRegisteredHeader: (orderNumber) =>
        `Commande enregistrée sur Rawnis30 (COD) — N° : ${orderNumber}`,
      whatsappConfirmedSubtotal: (total) => `Sous-total confirmé : ${total} (hors livraison)`,
    },
    orders: {
      backHome: "Retour à l'accueil",
      title: "Mes commandes",
      subtitle: "Consultez les commandes liées à votre compte et leur statut.",
      loading: "Chargement de vos commandes...",
      dbUnavailablePrefix: "L'historique nécessite la connexion à la base de données (",
      dbUnavailableMiddle: "). Vous pouvez suivre vos brouillons WhatsApp depuis le",
      cartLink: "panier",
      loginRequiredTitle: "Connexion requise",
      loginRequiredBody:
        "Connectez-vous pour suivre l'avancement de vos commandes sur Rawnis30.",
      loginButton: "Se connecter",
      errorText: "Impossible de charger vos commandes pour le moment.",
      emptyText: "Aucune commande n'est encore enregistrée sur votre compte.",
      browseProducts: "Parcourir les produits",
      subtotalBeforeShipping: "Sous-total produits (hors livraison) :",
      followWhatsApp: "Suivre sur WhatsApp",
      whatsappFollowText: (orderNumber, statusLabel, total) =>
        `Suivi de ma commande Rawnis30 — N° : ${orderNumber} (${statusLabel}) — Total : ${total}`,
    },
    login: {
      badge: "Session sécurisée (Cookie HttpOnly + scrypt)",
      title: "Compte Rawnis30",
      subtitlePrefix:
        "Connectez-vous pour soumettre une demande vendeur ou suivre vos commandes. Les droits sont toujours vérifiés côté serveur (",
      subtitleSuffix: ").",
      tabLogin: "Connexion",
      tabRegister: "Nouveau compte",
      nameLabel: "Nom complet",
      namePlaceholder: "Ex. : Amina El Idrissi",
      emailLabel: "Adresse e-mail",
      phoneLabel: "Téléphone (optionnel)",
      passwordLabel: "Mot de passe",
      passwordPlaceholderRegister: "8 caractères minimum",
      passwordPlaceholderLogin: "Entrez votre mot de passe",
      submitting: "Traitement en cours...",
      submitLogin: "Se connecter",
      submitRegister: "Créer un compte",
      successLogin: "Connexion réussie.",
      successRegister: "Compte créé et connecté avec succès.",
      genericError: "Opération impossible. Veuillez vérifier les champs saisis.",
      networkError: "Impossible de joindre le serveur. Vérifiez votre connexion.",
      demoFallbackPrefix: "Sans configuration de",
      demoFallbackMiddle: ", vous pouvez explorer l'interface via",
      vendorFormLink: "le formulaire vendeur",
      orWord: "ou",
      adminPreviewLink: "l'aperçu admin",
    },
    workWithUs: {
      backHome: "Retour à la boutique",
      eyebrow: "Partenariats Rawnis30",
      title: "Travailler avec nous",
      subtitle:
        "Choisissez le profil adapté à votre activité. En phase 1, nous accueillons les coopératives et artisans avant d'ouvrir les services en phase 3.",
      coopTitle: "Coopérative",
      coopDesc:
        "Pour les coopératives agricoles, féminines ou artisanales souhaitant présenter leurs produits à de nouveaux clients au Maroc.",
      coopAction: "Déposer un dossier coopérative",
      artisanTitle: "Artisan ou producteur indépendant",
      artisanDesc:
        "Pour les artisans et producteurs locaux disposant de produits réels, de photos claires et d'un WhatsApp actif.",
      artisanAction: "Déposer un dossier artisan",
      serviceTitle: "Prestataire de services",
      serviceBadge: "Bientôt — Phase 3",
      serviceDesc:
        "Un espace dédié aux services et au tourisme sera ajouté dans l'écosystème Rawnis30.",
      serviceExamples: "Exemples : livraison locale, photographie, emballage, guides touristiques ou hébergement.",
      serviceNote:
        "Note : le formulaire pour prestataires de services n'est pas encore relié à la base de données (Option A & ADR-001) ; il sera activé ultérieurement sans abonnement payant.",
      statusActiveBadge: "Disponible maintenant",
      vendorDashboardHint: "Vous avez déjà un compte vendeur ou une demande approuvée ?",
      vendorDashboardLink: "Ouvrir l'espace vendeur",
    },
    notFound: {
      title: "Page introuvable",
      body: "Le lien que vous essayez d'ouvrir n'est pas disponible actuellement.",
      backHome: "Retour à l'accueil",
    },
  },
};
