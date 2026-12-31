"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { VendorDashboard } from "@/components/VendorDashboard";
import { useLocale } from "@/modules/i18n/locale-context";

export function VendorDashboardPageView() {
  const { locale, dir } = useLocale();
  const isFr = locale === "fr";
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <BackArrow className="h-4 w-4" />
          <span>{isFr ? "Retour à l'accueil" : "العودة إلى الرئيسية"}</span>
        </Link>

        <Link
          href="/vendor"
          className="inline-flex min-h-[40px] items-center rounded-full border border-sand-200 bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
        >
          {isFr ? "Page d'inscription vendeur" : "صفحة الانضمام كبائع"}
        </Link>
      </div>

      <div className="mt-6 space-y-2">
        <p className="text-xs font-semibold text-clay">
          {isFr ? "Rawnis30 — Tableau de bord vendeur" : "Rawnis30 — لوحة البائع"}
        </p>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {isFr ? (
            <>
              Gestion de la boutique, des produits et des commandes{" "}
              <span dir="ltr">COD</span>
            </>
          ) : (
            <>
              إدارة المتجر والمنتجات وطلبات <span dir="ltr">COD</span>
            </>
          )}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          {isFr
            ? "Suivez le statut d'approbation de votre boutique, ajoutez de nouveaux produits à examiner, mettez à jour votre stock rapidement depuis le téléphone et préparez les commandes confirmées."
            : "يمكنك متابعة حالة اعتماد متجرك، إضافة منتجات جديدة للمراجعة، تحديث المخزون بسرعة من الهاتف، وتجهيز الطلبات المؤكدة."}
        </p>
      </div>

      <div className="mt-8">
        <VendorDashboard />
      </div>
    </div>
  );
}
