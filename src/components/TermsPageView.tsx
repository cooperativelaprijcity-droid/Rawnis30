"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldAlert } from "lucide-react";
import { useLocale } from "@/modules/i18n/locale-context";

export function TermsPageView() {
  const { locale, dir } = useLocale();
  const isFr = locale === "fr";
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <BackArrow className="h-4 w-4" />
        <span>{isFr ? "Retour à l'accueil" : "العودة إلى الرئيسية"}</span>
      </Link>

      <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          {isFr ? (
            <p>
              <strong>Brouillon préliminaire en attente de revue juridique :</strong>{" "}
              cette page ne constitue ni un conseil juridique ni une version définitive.
              Elle doit être relue et validée par un spécialiste juridique au Maroc
              (notamment au regard de la loi <span dir="ltr">31-08</span> sur la
              protection du consommateur, du commerce électronique et de la structure
              juridique retenue) avant le lancement commercial complet.
            </p>
          ) : (
            <p>
              <strong>مسودة أولية قيد المراجعة القانونية:</strong> هذه الصفحة ليست
              استشارة قانونية ولا صيغة نهائية. يجب مراجعتها واعتمادها من طرف مختص
              قانوني في المغرب (بما فيها مقتضيات حماية المستهلك{" "}
              <span dir="ltr">31-08</span> والتجارة الإلكترونية والشكل القانوني
              المناسب) قبل الإطلاق التجاري الكامل.
            </p>
          )}
        </div>
      </div>

      <article className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {isFr
            ? "Conditions d'utilisation — Rawnis30 (brouillon)"
            : "شروط الاستخدام — Rawnis30 (مسودة)"}
        </h1>

        {isFr ? (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">1. Rôle de la plateforme</h2>
              <p>
                <strong>Rawnis30</strong> (actuellement initiative individuelle en
                phase pilote <span dir="ltr">MVP</span>) agit comme intermédiaire
                numérique reliant coopératives et artisans locaux aux clients. Les
                produits et prix marqués comme démonstration sont affichés à titre
                indicatif uniquement.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">
                2. Prix, commandes et livraison
              </h2>
              <p>
                Les prix sont affichés en dirhams marocains (<span dir="ltr">MAD</span>
                ). À ce stade, seul le paiement à la livraison (<span dir="ltr">COD</span>
                ) est proposé, avec confirmation manuelle de la disponibilité et des
                frais d&apos;expédition selon la ville avant envoi.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">
                3. Obligations des vendeurs et contenu des produits
              </h2>
              <p>
                Les demandes vendeurs et les nouveaux produits (ainsi que les
                modifications de prix ou de description) sont vérifiés par
                l&apos;administration avant publication. Tout produit non conforme,
                image trompeuse ou allégation santé/certification non vérifiée est
                interdit.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">
                4. Annulation, retour et règlement financier
              </h2>
              <p>
                <strong>À finaliser juridiquement avant le lancement commercial :</strong>{" "}
                la politique d&apos;annulation, de retour et d&apos;échange, les règles
                de facturation et le mécanisme de reversement des vendeurs et des
                commissions une fois la forme juridique officielle retenue.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">1. دور المنصة</h2>
              <p>
                تعمل منصة <strong>Rawnis30</strong> (حالياً كمبادرة فردية في مرحلة
                التجربة <span dir="ltr">MVP</span>) كوسيط رقمي يربط التعاونيات
                والحرفيين المحليين بالعملاء. المنتجات والأسعار المعروضة بوسم تجريبي هي
                للعرض فقط.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">
                2. الأسعار والطلبات والتوصيل
              </h2>
              <p>
                تُعرض الأسعار بالدرهم المغربي (<span dir="ltr">MAD</span>)، ويُعتمد في
                هذه المرحلة على الدفع عند الاستلام (<span dir="ltr">COD</span>) مع
                تأكيد التوفر ومصاريف الشحن يدوياً حسب المدينة قبل الإرسال.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">
                3. التزامات البائعين ومحتوى المنتجات
              </h2>
              <p>
                تُراجع طلبات البائعين والمنتجات الجديدة (أو تعديلات السعر والوصف) من
                طرف الإدارة قبل النشر. يُحظر نشر منتجات مخالفة أو صور مضللة أو ادعاءات
                صحية أو شهادات جودة غير موثّقة.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-ink">
                4. الإلغاء والإرجاع والتسوية المالية
              </h2>
              <p>
                <strong>مطلوب حسمه قانونياً قبل التفعيل التجاري الكامل:</strong>{" "}
                سياسة الإلغاء والإرجاع والاستبدال، وضوابط الفوترة، وآلية تسوية مستحقات
                البائعين والعمولات بعد حسم الشكل القانوني الرسمي.
              </p>
            </section>
          </>
        )}
      </article>
    </div>
  );
}
