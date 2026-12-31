"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { SAMPLE_CATEGORIES } from "@/modules/catalog/sample-data";
import type { SellerKind } from "@/modules/catalog/types";
import type { Locale } from "@/modules/i18n/config";
import { useLocale } from "@/modules/i18n/locale-context";
import {
  localizeCategoryBySlug,
  localizeRegion,
} from "@/modules/i18n/onboarding-fr";
import {
  createVendorApplication,
  type NewVendorApplicationInput,
} from "@/modules/vendor-onboarding/storage";
import {
  MOROCCAN_REGIONS,
  type VendorApplication,
} from "@/modules/vendor-onboarding/types";

interface FormErrors {
  storeName?: string;
  contactName?: string;
  whatsappPhone?: string;
  city?: string;
  story?: string;
  sampleMediaUrl?: string;
  confirmations?: string;
}

const DEFAULT_CONFIRMATIONS = {
  hasRealStock: false,
  hasClearPricing: false,
  hasRealPhotos: false,
  canReplyWithin24h: false,
  understandsManualVerification: false,
};

function buildWhatsAppSummary(app: VendorApplication, locale: Locale): string {
  const categoryName = localizeCategoryBySlug(
    app.primaryCategorySlug,
    app.primaryCategorySlug,
    locale
  );
  if (locale === "fr") {
    const kindLabel =
      app.kind === "COOPERATIVE" ? "Coopérative" : "Artisan indépendant";
    return [
      `Demande d'inscription pilote — Rawnis30`,
      `Référence : ${app.referenceCode}`,
      `Type : ${kindLabel}`,
      `Nom : ${app.storeName}`,
      `Responsable : ${app.contactName}`,
      `WhatsApp : ${app.whatsappPhone}`,
      `Ville/Région : ${app.city} — ${localizeRegion(app.region, "fr")}`,
      `Catégorie : ${categoryName}`,
      `Nombre estimé de produits : ${app.productCountEstimate}`,
      app.priceRangeNote ? `Fourchette de prix : ${app.priceRangeNote}` : null,
      `Présentation : ${app.story}`,
      app.sampleMediaUrl ? `Lien photos/page : ${app.sampleMediaUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  }

  const kindLabel = app.kind === "COOPERATIVE" ? "تعاونية" : "حرفي مستقل";
  return [
    `طلب انضمام تجريبي — Rawnis30`,
    `المرجع: ${app.referenceCode}`,
    `النوع: ${kindLabel}`,
    `الاسم: ${app.storeName}`,
    `المسؤول: ${app.contactName}`,
    `الواتساب: ${app.whatsappPhone}`,
    `المدينة/الجهة: ${app.city} — ${app.region}`,
    `التصنيف: ${categoryName}`,
    `عدد المنتجات التقريبي: ${app.productCountEstimate}`,
    app.priceRangeNote ? `نطاق الأسعار: ${app.priceRangeNote}` : null,
    `نبذة عن المنتجات: ${app.story}`,
    app.sampleMediaUrl ? `رابط الصور/الحساب: ${app.sampleMediaUrl}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function VendorApplicationForm() {
  const { locale, dir } = useLocale();
  const isFr = locale === "fr";
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const ltrAlignClass = isFr ? "text-left" : "text-end";

  const [kind, setKind] = useState<SellerKind>("COOPERATIVE");
  const [storeName, setStoreName] = useState("");
  const [contactName, setContactName] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState<string>("سوس ماسة");
  const [primaryCategorySlug, setPrimaryCategorySlug] = useState<string>(
    SAMPLE_CATEGORIES[0]?.slug ?? "natural-oils"
  );
  const [productCountEstimate, setProductCountEstimate] = useState("5");
  const [priceRangeNote, setPriceRangeNote] = useState("");
  const [story, setStory] = useState("");
  const [sampleMediaUrl, setSampleMediaUrl] = useState("");
  const [confirmations, setConfirmations] = useState(DEFAULT_CONFIRMATIONS);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedMode, setSavedMode] = useState<"api" | "demo">("demo");
  const [submittedApp, setSubmittedApp] = useState<VendorApplication | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const toggleConfirmation = (key: keyof typeof DEFAULT_CONFIRMATIONS) => {
    setConfirmations((prev) => ({ ...prev, [key]: !prev[key] }));
    if (errors.confirmations) {
      setErrors((prev) => ({ ...prev, confirmations: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (storeName.trim().length < 3) {
      nextErrors.storeName = isFr
        ? "Veuillez saisir le nom de la coopérative ou de l'atelier (3 caractères min.)."
        : "المرجو إدخال اسم التعاونية أو الورشة (3 أحرف على الأقل).";
    }
    if (contactName.trim().length < 3) {
      nextErrors.contactName = isFr
        ? "Veuillez saisir le nom du responsable des confirmations."
        : "المرجو إدخال اسم الشخص المسؤول عن تأكيد الطلبات.";
    }
    const digitsOnly = whatsappPhone.replace(/\D/g, "");
    if (digitsOnly.length < 9) {
      nextErrors.whatsappPhone = isFr
        ? "Veuillez saisir un numéro WhatsApp valide (ex. 06 00 00 00 00)."
        : "المرجو إدخال رقم واتساب صحيح (مثال: 06 00 00 00 00).";
    }
    if (city.trim().length < 2) {
      nextErrors.city = isFr
        ? "Veuillez préciser la ville ou la commune."
        : "المرجو تحديد المدينة أو الجماعة.";
    }
    if (story.trim().length < 15) {
      nextErrors.story = isFr
        ? "Ajoutez une brève description des produits et de la fabrication (15 caractères min.)."
        : "أضف وصفاً مختصراً للمنتجات وطريقة الصنع (15 حرفاً على الأقل).";
    }
    if (sampleMediaUrl.trim()) {
      try {
        const parsed = new URL(sampleMediaUrl.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) {
          nextErrors.sampleMediaUrl = isFr
            ? "Le lien doit commencer par https:// ou http://"
            : "الرابط يجب أن يبدأ بـ https:// أو http://";
        }
      } catch {
        nextErrors.sampleMediaUrl = isFr
          ? "Format du lien invalide."
          : "صيغة الرابط غير صحيحة.";
      }
    }

    const allChecked = Object.values(confirmations).every(Boolean);
    if (!allChecked) {
      nextErrors.confirmations = isFr
        ? "Veuillez cocher toutes les confirmations de préparation terrain avant d'envoyer."
        : "المرجو التأشير على جميع إقرارات الجاهزية الميدانية قبل إرسال الطلب.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setSubmitError(null);
    setRequiresLogin(false);
    if (Object.keys(validationErrors).length > 0) return;

    const parsedCount = Number.parseInt(productCountEstimate, 10);
    const input: NewVendorApplicationInput = {
      storeName,
      kind,
      contactName,
      whatsappPhone,
      city,
      region,
      primaryCategorySlug,
      productCountEstimate:
        Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : 1,
      priceRangeNote,
      story,
      sampleMediaUrl,
      sellerConfirmations: confirmations,
    };

    setSubmitting(true);
    try {
      const response = await fetch("/api/vendor/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (response.ok) {
        const body = (await response.json()) as {
          data?: {
            store?: {
              id: string;
              referenceCode: string;
              name: string;
              createdAt: string;
            };
          };
        };
        const createdStore = body.data?.store;
        if (createdStore) {
          const now = createdStore.createdAt ?? new Date().toISOString();
          setSubmittedApp({
            id: createdStore.id,
            referenceCode: createdStore.referenceCode,
            storeName: createdStore.name,
            kind,
            contactName: contactName.trim(),
            whatsappPhone: whatsappPhone.trim(),
            city: city.trim(),
            region,
            primaryCategorySlug,
            productCountEstimate: input.productCountEstimate,
            priceRangeNote: priceRangeNote.trim(),
            story: story.trim(),
            sampleMediaUrl: sampleMediaUrl.trim(),
            sellerConfirmations: confirmations,
            checklist: {},
            status: "PENDING",
            adminNotes: "",
            createdAt: now,
            updatedAt: now,
            isDemo: false,
          });
          setSavedMode("api");
          setCopied(false);
          return;
        }
      }

      if (response.status === 401) {
        setRequiresLogin(true);
        setSubmitError(
          isFr
            ? "L'envoi d'une vraie demande nécessite de vous connecter d'abord pour protéger les données des vendeurs."
            : "يتطلب إرسال الطلب الحقيقي تسجيل الدخول أولاً لحماية بيانات البائعين."
        );
        return;
      }

      if (response.status === 503) {
        const created = createVendorApplication(input);
        setSavedMode("demo");
        setSubmittedApp(created);
        setCopied(false);
        return;
      }

      const errorBody = (await response.json().catch(() => ({}))) as {
        error?: { message?: string; details?: Record<string, string[]> };
      };
      const firstDetail = errorBody.error?.details
        ? Object.values(errorBody.error.details).flat()[0]
        : undefined;
      setSubmitError(
        firstDetail ??
          errorBody.error?.message ??
          (isFr
            ? "Impossible d'envoyer la demande. Veuillez vérifier les champs et réessayer."
            : "تعذر إرسال الطلب. المرجو مراجعة الحقول والمحاولة مجدداً.")
      );
    } catch {
      const created = createVendorApplication(input);
      setSavedMode("demo");
      setSubmittedApp(created);
      setCopied(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!submittedApp || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(
        buildWhatsAppSummary(submittedApp, locale)
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setSubmittedApp(null);
    setStoreName("");
    setContactName("");
    setWhatsappPhone("");
    setCity("");
    setPriceRangeNote("");
    setStory("");
    setSampleMediaUrl("");
    setConfirmations(DEFAULT_CONFIRMATIONS);
    setErrors({});
    setSubmitError(null);
    setRequiresLogin(false);
    setCopied(false);
  };

  if (submittedApp) {
    return (
      <section
        id="vendor-application-success"
        className="rounded-3xl border border-olive/30 bg-white p-6 shadow-soft sm:p-8"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-olive-light text-olive">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold text-olive">
              {savedMode === "api"
                ? isFr
                  ? "Demande enregistrée dans la base de données (PENDING)"
                  : "تم تسجيل الطلب في قاعدة البيانات (PENDING)"
                : isFr
                  ? "Demande enregistrée en démo (stockage local)"
                  : "تم تسجيل الطلب تجريبياً (حفظ محلي)"}
            </p>
            <h2 className="text-xl font-bold text-ink">
              {submittedApp.storeName}
            </h2>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-sand-200 bg-sand-50 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-ink-muted">
              {savedMode === "api"
                ? isFr
                  ? "Référence de la demande"
                  : "الرقم المرجعي للطلب"
                : isFr
                  ? "Référence de démonstration"
                  : "الرقم المرجعي التجريبي"}
            </span>
            <span
              dir="ltr"
              className="rounded-lg border border-sand-200 bg-white px-2.5 py-1 font-mono text-xs font-bold text-ink"
            >
              {submittedApp.referenceCode}
            </span>
          </div>
          <p className="mt-3 leading-relaxed text-ink-muted">
            {savedMode === "api" ? (
              isFr ? (
                <>
                  Votre demande est enregistrée dans <span dir="ltr">PostgreSQL</span>{" "}
                  et attend la vérification terrain par l&apos;administration avant
                  publication.
                </>
              ) : (
                <>
                  حُفظ طلبك بنجاح داخل <span dir="ltr">PostgreSQL</span> وهو الآن
                  بانتظار مراجعة الإدارة والتحقق الميداني قبل النشر العام.
                </>
              )
            ) : isFr ? (
              <>
                Ce formulaire fonctionne actuellement en mode démonstration : votre
                demande est sauvegardée localement (<span dir="ltr">localStorage</span>
                ) pour la tester dans <span dir="ltr">/admin</span>. Aucune donnée
                n&apos;a encore été envoyée vers une base de données en direct.
              </>
            ) : (
              <>
                هذا النموذج يعمل حالياً في وضع العرض التجريبي: حُفظ الطلب داخل
                متصفحك فقط (<span dir="ltr">localStorage</span>) لتتمكن من تجربته
                مباشرة داخل لوحة الإدارة <span dir="ltr">/admin</span>. لم تُرسل أي
                بيانات إلى قاعدة بيانات حية بعد.
              </>
            )}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/admin"
            id="go-to-admin-after-submit"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay"
          >
            <span>
              {isFr
                ? "Examiner la demande dans /admin"
                : "مراجعة الطلب في لوحة الإدارة"}
            </span>
            <ForwardArrow className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-sand-300 bg-white px-5 text-sm font-medium text-ink transition-colors hover:bg-sand-100"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-olive" />
                <span>
                  {isFr
                    ? "Résumé copié pour WhatsApp"
                    : "تم نسخ الملخص لواتساب"}
                </span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-ink-muted" />
                <span>{isFr ? "Copier le résumé" : "نسخ ملخص الطلب"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full px-5 text-sm font-medium text-ink-muted transition-colors hover:bg-sand-100 hover:text-ink"
          >
            {isFr ? "Soumettre une autre demande" : "تسجيل طلب تجريبي آخر"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      id="vendor-application-form"
      className="rounded-3xl border border-sand-200 bg-white p-5 shadow-soft sm:p-8"
    >
      <div className="mb-6 flex flex-col gap-2 border-b border-sand-200 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-ink">
            {isFr
              ? "Formulaire d'inscription vendeur (v1)"
              : "نموذج طلب انضمام بائع (نسخة أولى)"}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-clay/30 bg-clay-light px-3 py-1 text-[11px] font-semibold text-clay-dark">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isFr ? "Démo — stockage local uniquement" : "تجريبي — حفظ محلي فقط"}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-ink-muted">
          {isFr ? (
            <>
              En l&apos;absence de base de données connectée, les champs sont
              conservés temporairement dans votre navigateur pour tester le parcours
              dans{" "}
              <Link
                href="/admin"
                className="font-semibold text-clay underline underline-offset-4"
              >
                <span dir="ltr">/admin</span>
              </Link>
              . N&apos;entrez pas de données sensibles avant l&apos;activation de la
              base de données.
            </>
          ) : (
            <>
              جميع الحقول تُحفظ مؤقتاً في متصفحك لتجربة رحلة البائع ومراجعتها في{" "}
              <Link
                href="/admin"
                className="font-semibold text-clay underline underline-offset-4"
              >
                <span dir="ltr">/admin</span>
              </Link>
              . لا تُدخل بيانات شخصية حساسة حتى يتم ربط قاعدة البيانات والحماية.
            </>
          )}
        </p>
      </div>

      {/* نوع البائع */}
      <fieldset className="mb-6">
        <legend className="mb-2.5 text-sm font-semibold text-ink">
          {isFr ? "Type d'activité" : "نوع النشاط"}
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            id="seller-kind-cooperative"
            onClick={() => setKind("COOPERATIVE")}
            aria-pressed={kind === "COOPERATIVE"}
            className={`flex min-h-[56px] items-center gap-3 rounded-2xl border p-3.5 text-start transition-colors ${
              kind === "COOPERATIVE"
                ? "border-clay bg-clay-light/60 text-ink"
                : "border-sand-200 bg-sand-50 text-ink-muted hover:border-sand-300"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                kind === "COOPERATIVE"
                  ? "bg-clay text-white"
                  : "border border-sand-200 bg-white text-ink-muted"
              }`}
            >
              <Users className="h-4 w-4" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-bold text-ink">
                {isFr ? "Coopérative" : "تعاونية"}
              </span>
              <span className="text-xs text-ink-muted">
                {isFr
                  ? "Agricole, féminine ou artisanale collective"
                  : "فلاحية، نسائية أو حرفية جماعية"}
              </span>
            </span>
          </button>

          <button
            type="button"
            id="seller-kind-artisan"
            onClick={() => setKind("ARTISAN")}
            aria-pressed={kind === "ARTISAN"}
            className={`flex min-h-[56px] items-center gap-3 rounded-2xl border p-3.5 text-start transition-colors ${
              kind === "ARTISAN"
                ? "border-clay bg-clay-light/60 text-ink"
                : "border-sand-200 bg-sand-50 text-ink-muted hover:border-sand-300"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                kind === "ARTISAN"
                  ? "bg-clay text-white"
                  : "border border-sand-200 bg-white text-ink-muted"
              }`}
            >
              <Store className="h-4 w-4" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-bold text-ink">
                {isFr ? "Artisan ou producteur indépendant" : "حرفي أو منتج مستقل"}
              </span>
              <span className="text-xs text-ink-muted">
                {isFr
                  ? "Atelier individuel ou producteur local"
                  : "ورشة فردية أو منتج محلي"}
              </span>
            </span>
          </button>
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="vendor-store-name"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr
              ? "Nom de la coopérative ou de l'atelier *"
              : "اسم التعاونية أو الورشة *"}
          </label>
          <input
            id="vendor-store-name"
            type="text"
            value={storeName}
            onChange={(e) => {
              setStoreName(e.target.value);
              if (errors.storeName)
                setErrors((prev) => ({ ...prev, storeName: undefined }));
            }}
            placeholder={
              isFr
                ? "Ex. : Coopérative Amal Souss (démo)"
                : "مثال: تعاونية أمل سوس (تجريبي)"
            }
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          />
          {errors.storeName && (
            <p className="mt-1.5 text-xs font-medium text-red-700">
              {errors.storeName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="vendor-contact-name"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr ? "Nom complet du responsable *" : "الاسم الكامل للمسؤول *"}
          </label>
          <input
            id="vendor-contact-name"
            type="text"
            value={contactName}
            onChange={(e) => {
              setContactName(e.target.value);
              if (errors.contactName)
                setErrors((prev) => ({ ...prev, contactName: undefined }));
            }}
            placeholder={
              isFr
                ? "Personne chargée de confirmer les commandes"
                : "الشخص المكلف بتأكيد الطلبات"
            }
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          />
          {errors.contactName && (
            <p className="mt-1.5 text-xs font-medium text-red-700">
              {errors.contactName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="vendor-whatsapp"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr ? "Numéro WhatsApp de confirmation *" : "رقم واتساب للتأكيد *"}
          </label>
          <input
            id="vendor-whatsapp"
            type="tel"
            dir="ltr"
            value={whatsappPhone}
            onChange={(e) => {
              setWhatsappPhone(e.target.value);
              if (errors.whatsappPhone)
                setErrors((prev) => ({ ...prev, whatsappPhone: undefined }));
            }}
            placeholder="06 00 00 00 00"
            className={`min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15 ${ltrAlignClass}`}
          />
          {errors.whatsappPhone && (
            <p className="mt-1.5 text-xs font-medium text-red-700">
              {errors.whatsappPhone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="vendor-city"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr ? "Ville ou commune *" : "المدينة أو الجماعة *"}
          </label>
          <input
            id="vendor-city"
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (errors.city)
                setErrors((prev) => ({ ...prev, city: undefined }));
            }}
            placeholder={
              isFr
                ? "Ex. : Taroudant, Fès, Khénifra..."
                : "مثال: تارودانت، فاس، خنيفرة..."
            }
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          />
          {errors.city && (
            <p className="mt-1.5 text-xs font-medium text-red-700">
              {errors.city}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="vendor-region"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr ? "Région" : "الجهة"}
          </label>
          <select
            id="vendor-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          >
            {MOROCCAN_REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {localizeRegion(reg, locale)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="vendor-category"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr ? "Catégorie principale" : "التصنيف الأساسي"}
          </label>
          <select
            id="vendor-category"
            value={primaryCategorySlug}
            onChange={(e) => setPrimaryCategorySlug(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          >
            {SAMPLE_CATEGORIES.map((category) => (
              <option key={category.slug} value={category.slug}>
                {isFr ? category.nameFr : category.nameAr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="vendor-product-count"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr
              ? "Nombre estimé de produits prêts"
              : "عدد المنتجات الجاهزة حالياً (تقريباً)"}
          </label>
          <input
            id="vendor-product-count"
            type="number"
            min={1}
            max={500}
            value={productCountEstimate}
            onChange={(e) => setProductCountEstimate(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          />
        </div>

        <div>
          <label
            htmlFor="vendor-price-range"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {isFr
              ? "Fourchette de prix estimée (optionnel)"
              : "نطاق الأسعار التقريبي (اختياري)"}
          </label>
          <input
            id="vendor-price-range"
            type="text"
            value={priceRangeNote}
            onChange={(e) => setPriceRangeNote(e.target.value)}
            placeholder={
              isFr ? "Ex. : de 90 à 350 MAD" : "مثال: من 90 إلى 350 درهم"
            }
            className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
          />
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="vendor-story"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          {isFr
            ? "Brève présentation des produits et de l'atelier *"
            : "وصف مختصر للمنتجات وقصة التعاونية/الورشة *"}
        </label>
        <textarea
          id="vendor-story"
          rows={4}
          value={story}
          onChange={(e) => {
            setStory(e.target.value);
            if (errors.story)
              setErrors((prev) => ({ ...prev, story: undefined }));
          }}
          placeholder={
            isFr
              ? "Quels sont vos 3 produits phares ? Comment sont-ils fabriqués ? D'où viennent les matières premières ?"
              : "ما أهم 3 منتجات تود عرضها؟ كيف تُصنع؟ ومن أين تأتي المواد الأولية؟"
          }
          className="w-full rounded-xl border border-sand-300 bg-sand-50/50 p-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
        />
        {errors.story && (
          <p className="mt-1.5 text-xs font-medium text-red-700">
            {errors.story}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label
          htmlFor="vendor-media-url"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          {isFr
            ? "Lien vers vos photos ou page sociale (optionnel)"
            : "رابط صور المنتجات أو صفحة التواصل (اختياري)"}
        </label>
        <input
          id="vendor-media-url"
          type="url"
          dir="ltr"
          value={sampleMediaUrl}
          onChange={(e) => {
            setSampleMediaUrl(e.target.value);
            if (errors.sampleMediaUrl)
              setErrors((prev) => ({ ...prev, sampleMediaUrl: undefined }));
          }}
          placeholder="https://..."
          className={`min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15 ${ltrAlignClass}`}
        />
        {errors.sampleMediaUrl && (
          <p className="mt-1.5 text-xs font-medium text-red-700">
            {errors.sampleMediaUrl}
          </p>
        )}
      </div>

      <fieldset className="mt-6 rounded-2xl border border-sand-200 bg-sand-50 p-4 sm:p-5">
        <legend className="sr-only">
          {isFr
            ? "Confirmations de préparation terrain (obligatoires)"
            : "إقرارات الجاهزية الميدانية (إلزامية قبل المراجعة)"}
        </legend>
        <p aria-hidden="true" className="text-sm font-bold text-ink">
          {isFr
            ? "Confirmations de préparation terrain (obligatoires avant examen)"
            : "إقرارات الجاهزية الميدانية (إلزامية قبل المراجعة)"}
        </p>
        <div className="mt-3 space-y-3">
          {[
            {
              key: "hasRealStock" as const,
              text: isFr
                ? "Les produits proposés sont réels et effectivement disponibles."
                : "المنتجات المعروضة حقيقية ومتوفرة فعلياً للتسليم.",
            },
            {
              key: "hasClearPricing" as const,
              text: isFr
                ? "Les prix indiqués sont clairs et définitifs avec poids, volume ou taille."
                : "الأسعار المقترحة واضحة ونهائية مع تحديد الوزن أو السعة أو المقاس.",
            },
            {
              key: "hasRealPhotos" as const,
              text: isFr
                ? "Je dispose de photos réelles et nettes (prises au téléphone en lumière naturelle)."
                : "أتوفر على صور حقيقية وواضحة (ملتقطة بهاتف في ضوء طبيعي).",
            },
            {
              key: "canReplyWithin24h" as const,
              text: isFr
                ? "Je peux répondre sur WhatsApp sous 24 h pour confirmer les commandes et le stock."
                : "يمكنني الرد عبر واتساب لتأكيد توفر الطلب وتحديث المخزون خلال 24 ساعة.",
            },
            {
              key: "understandsManualVerification" as const,
              text: isFr
                ? "Je comprends que toute mention qualité ou certification (ex. bio) nécessite une vérification préalable."
                : "أعلم أن أي وسم جودة أو شهادة (مثل بيو/عضوي) لا يُنشر إلا بعد تحقق الإدارة.",
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl p-2 text-sm text-ink transition-colors hover:bg-white"
            >
              <input
                type="checkbox"
                checked={confirmations[item.key]}
                onChange={() => toggleConfirmation(item.key)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-sand-300 text-clay accent-clay"
              />
              <span className="leading-relaxed">{item.text}</span>
            </label>
          ))}
        </div>

        {errors.confirmations && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errors.confirmations}</span>
          </div>
        )}
      </fieldset>

      {submitError && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium leading-relaxed text-red-800"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
          {requiresLogin && (
            <Link
              href="/login"
              className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-sand-50 hover:bg-clay"
            >
              {isFr ? "Se connecter" : "تسجيل الدخول"}
            </Link>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          id="submit-vendor-application"
          disabled={submitting}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-7 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>
            {submitting
              ? isFr
                ? "Envoi en cours..."
                : "جاري إرسال الطلب..."
              : isFr
                ? "Envoyer la demande"
                : "إرسال طلب الانضمام"}
          </span>
          <ForwardArrow className="h-4 w-4" />
        </button>

        <Link
          href="/admin"
          className="inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-ink-muted transition-colors hover:text-clay"
        >
          {isFr
            ? "Ouvrir l'aperçu modération (/admin)"
            : "فتح لوحة المراجعة التجريبية (/admin)"}
        </Link>
      </div>
    </form>
  );
}
