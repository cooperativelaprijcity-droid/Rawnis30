"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Smartphone,
} from "lucide-react";
import { VendorApplicationForm } from "@/components/VendorApplicationForm";
import { useLocale } from "@/modules/i18n/locale-context";

export function VendorPageView() {
  const { locale, dir } = useLocale();
  const isFr = locale === "fr";
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <BackArrow className="h-4 w-4" />
          <span>{isFr ? "Retour à l'accueil" : "العودة إلى الرئيسية"}</span>
        </Link>

        <Link
          href="/admin"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
        >
          <ClipboardCheck className="h-4 w-4 text-clay" />
          <span>
            {isFr ? "Tableau de modération (démo)" : "لوحة المراجعة التجريبية"}
          </span>
          <ForwardArrow className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        <p className="text-xs font-semibold text-clay">
          {isFr ? "Espace vendeur — Phase 1" : "لوحة البائع — المرحلة 1"}
        </p>
        <h1 className="text-3xl font-bold leading-snug text-ink sm:text-4xl">
          {isFr
            ? "Rejoignez la première promotion de coopératives et d'artisans Rawnis30"
            : "انضم إلى الدفعة الأولى من تعاونيات وحرفيي Rawnis30"}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          {isFr ? (
            <>
              Nous préparons l&apos;intégration des 5 à 10 premières coopératives et
              artisans gratuitement et sans abonnement mensuel. Testez le formulaire
              d&apos;inscription ci-dessous, puis consultez-le sur{" "}
              <span dir="ltr">/admin</span> avec la liste de vérification terrain.
            </>
          ) : (
            <>
              نستعد لاستقطاب أول 5 إلى 10 تعاونيات وحرفيين لاختبار المنصة مجاناً دون
              اشتراك شهري. يمكنك الآن تجربة نموذج طلب الانضمام أدناه، ثم مراجعته عبر
              صفحة <span dir="ltr">/admin</span> وقائمة التحقق الميدانية.
            </>
          )}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <Camera className="h-5 w-5 text-clay" />
          <h2 className="mt-3 text-base font-bold text-ink">
            {isFr ? "Photos nettes et produit réel" : "صور واضحة ومنتج حقيقي"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {isFr
              ? "Des photos prises au smartphone en lumière naturelle avec un prix et une unité clairs suffisent."
              : "يمكن التقاط الصور بهاتف ذكي في ضوء طبيعي مع سعر ووحدة واضحة."}
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <Smartphone className="h-5 w-5 text-olive" />
          <h2 className="mt-3 text-base font-bold text-ink">
            {isFr ? "Gestion depuis le téléphone" : "إدارة من الهاتف"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {isFr
              ? "Un numéro WhatsApp disponible pour confirmer les commandes et mettre à jour le stock sous 24 h."
              : "توفر رقم واتساب لتأكيد الطلبات وتحديث المخزون خلال 24 ساعة."}
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <CheckCircle2 className="h-5 w-5 text-ink" />
          <h2 className="mt-3 text-base font-bold text-ink">
            {isFr ? "Conditions transparentes" : "شروط شفافة"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {isFr
              ? "Aucun abonnement mensuel durant le pilote ; tout accord sur la livraison et la commission est documenté à l'avance."
              : "لا اشتراكات شهرية في مرحلة الاختبار؛ كل اتفاق على الشحن والعمولة يُوثّق مسبقاً."}
          </p>
        </div>
      </div>

      <div className="mt-10">
        <VendorApplicationForm />
      </div>

      <div className="mt-8 rounded-2xl border border-sand-200 bg-sand-100/70 p-6">
        <h2 className="text-lg font-bold text-ink">
          {isFr
            ? "Vous avez déjà une boutique enregistrée ou approuvée ?"
            : "هل لديك متجر مسجّل أو معتمد بالفعل؟"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {isFr ? (
            <>
              Suivez l&apos;état de votre demande ou gérez vos produits, votre stock
              et vos commandes <span dir="ltr">COD</span> depuis votre téléphone via
              le tableau de bord vendeur.
            </>
          ) : (
            <>
              يمكنك متابعة حالة طلب الانضمام أو إدارة منتجاتك ومخزونك وطلبات{" "}
              <span dir="ltr">COD</span> من الهاتف عبر لوحة البائع الجديدة.
            </>
          )}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/vendor/dashboard"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay"
          >
            <span>{isFr ? "Ouvrir l'espace vendeur" : "فتح لوحة البائع"}</span>
            <ForwardArrow className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sand-300 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
          >
            <span>{isFr ? "Se connecter" : "تسجيل الدخول"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
