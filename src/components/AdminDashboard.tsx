"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Copy,
  History,
  MapPin,
  Package,
  RotateCcw,
  Search,
  ShieldAlert,
  Store,
  Users,
} from "lucide-react";
import { AdminOrdersPanel } from "@/components/AdminOrdersPanel";
import { AdminProductsPanel } from "@/components/AdminProductsPanel";
import type { Locale } from "@/modules/i18n/config";
import { useLocale } from "@/modules/i18n/locale-context";
import {
  getApplicationStatusMeta,
  localizeCategoryBySlug,
  localizeChecklistItem,
  localizeRegion,
} from "@/modules/i18n/onboarding-fr";
import {
  FIELD_VERIFICATION_CHECKLIST,
  getChecklistProgress,
} from "@/modules/vendor-onboarding/checklist";
import {
  SAMPLE_AUDIT_LOG,
  SAMPLE_VENDOR_APPLICATIONS,
} from "@/modules/vendor-onboarding/sample-applications";
import {
  appendAuditEntry,
  loadAdminAuditLog,
  loadVendorApplications,
  resetDemoOnboardingData,
  saveVendorApplications,
} from "@/modules/vendor-onboarding/storage";
import type {
  AdminAuditEntry,
  VendorApplication,
  VendorApplicationStatus,
} from "@/modules/vendor-onboarding/types";

type AdminTab = "applications" | "products" | "orders" | "checklist" | "audit";
type StatusFilter = "ALL" | VendorApplicationStatus;

function formatDateShort(iso: string, intlLocale: string): string {
  try {
    return new Intl.DateTimeFormat(intlLocale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildChecklistCopyText(locale: Locale): string {
  const isFr = locale === "fr";
  const header = isFr
    ? "Liste de vérification terrain — Premières coopératives et artisans Rawnis30"
    : "قائمة التحقق الميدانية — قبول أول تعاونيات وحرفيي Rawnis30";
  const lines = [
    header,
    "--------------------------------------------------",
    ...FIELD_VERIFICATION_CHECKLIST.map((rawItem, index) => {
      const item = localizeChecklistItem(rawItem, locale);
      const reqTag = item.requiredForApproval
        ? isFr
          ? " (obligatoire)"
          : " (إلزامي)"
        : isFr
          ? " (recommandé)"
          : " (مستحسن)";
      return `[ ] ${index + 1}. ${item.label}${reqTag}\n    ${item.description}`;
    }),
  ];
  return lines.join("\n");
}

export function AdminDashboard() {
  const { locale, dir, meta: localeMeta } = useLocale();
  const isFr = locale === "fr";
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<AdminTab>("applications");
  const [applications, setApplications] = useState<VendorApplication[]>(
    SAMPLE_VENDOR_APPLICATIONS
  );
  const [auditLog, setAuditLog] =
    useState<AdminAuditEntry[]>(SAMPLE_AUDIT_LOG);
  const [hydrated, setHydrated] = useState(false);

  const [dataSource, setDataSource] = useState<"demo" | "api">("demo");
  const [authRequiredStatus, setAuthRequiredStatus] = useState<401 | 403 | null>(
    null
  );
  const [savingApi, setSavingApi] = useState(false);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    SAMPLE_VENDOR_APPLICATIONS[0]?.id ?? ""
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [checklistCopied, setChecklistCopied] = useState(false);

  const mapApiStore = (raw: {
    id: string;
    referenceCode: string;
    name: string;
    kind: "COOPERATIVE" | "ARTISAN";
    status: VendorApplicationStatus;
    primaryCategorySlug: string | null;
    contactName: string | null;
    whatsappPhone: string | null;
    city: string;
    region: string;
    story: string;
    productCountEstimate: number;
    priceRangeNote: string | null;
    sampleMediaUrl: string | null;
    sellerConfirmations: unknown;
    verificationChecklist: unknown;
    adminNotes: string | null;
    createdAt: string;
    updatedAt: string;
    isDemo: boolean;
  }): VendorApplication => {
    const confirmationsObj =
      raw.sellerConfirmations &&
      typeof raw.sellerConfirmations === "object" &&
      !Array.isArray(raw.sellerConfirmations)
        ? (raw.sellerConfirmations as Partial<
            VendorApplication["sellerConfirmations"]
          >)
        : {};
    const checklistObj =
      raw.verificationChecklist &&
      typeof raw.verificationChecklist === "object" &&
      !Array.isArray(raw.verificationChecklist)
        ? (raw.verificationChecklist as Record<string, boolean>)
        : {};

    return {
      id: raw.id,
      referenceCode: raw.referenceCode,
      storeName: raw.name,
      kind: raw.kind,
      contactName: raw.contactName ?? "",
      whatsappPhone: raw.whatsappPhone ?? "",
      city: raw.city,
      region: raw.region,
      primaryCategorySlug: raw.primaryCategorySlug ?? "",
      productCountEstimate: raw.productCountEstimate,
      priceRangeNote: raw.priceRangeNote ?? "",
      story: raw.story,
      sampleMediaUrl: raw.sampleMediaUrl ?? "",
      sellerConfirmations: {
        hasRealStock: Boolean(confirmationsObj.hasRealStock),
        hasClearPricing: Boolean(confirmationsObj.hasClearPricing),
        hasRealPhotos: Boolean(confirmationsObj.hasRealPhotos),
        canReplyWithin24h: Boolean(confirmationsObj.canReplyWithin24h),
        understandsManualVerification: Boolean(
          confirmationsObj.understandsManualVerification
        ),
      },
      checklist: checklistObj,
      status: raw.status,
      adminNotes: raw.adminNotes ?? "",
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      isDemo: raw.isDemo,
    };
  };

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const [storesRes, overviewRes] = await Promise.all([
          fetch("/api/admin/stores", { cache: "no-store" }),
          fetch("/api/admin/overview", { cache: "no-store" }),
        ]);

        if (cancelled) return;

        if (storesRes.ok && overviewRes.ok) {
          const storesBody = (await storesRes.json()) as {
            data?: { stores?: Parameters<typeof mapApiStore>[0][] };
          };
          const overviewBody = (await overviewRes.json()) as {
            data?: {
              recentAuditLogs?: Array<{
                id: string;
                actorLabel: string;
                action: string;
                entityId: string;
                fromStatus: VendorApplicationStatus | null;
                toStatus: VendorApplicationStatus | null;
                note: string | null;
                createdAt: string;
              }>;
            };
          };

          const liveApps = (storesBody.data?.stores ?? []).map(mapApiStore);
          const storeNameById = new Map(
            liveApps.map((app) => [app.id, app.storeName])
          );
          const liveAudit: AdminAuditEntry[] = (
            overviewBody.data?.recentAuditLogs ?? []
          ).map((entry) => ({
            id: entry.id,
            applicationId: entry.entityId,
            storeName: storeNameById.get(entry.entityId) ?? "System",
            action: entry.action,
            fromStatus: entry.fromStatus ?? undefined,
            toStatus: entry.toStatus ?? undefined,
            note: entry.note ?? "",
            actorLabel: entry.actorLabel,
            createdAt: entry.createdAt,
          }));

          setDataSource("api");
          setAuthRequiredStatus(null);
          setApplications(liveApps);
          setAuditLog(liveAudit);
          setSelectedId(liveApps[0]?.id ?? "");
          setNoteDraft(liveApps[0]?.adminNotes ?? "");
          setHydrated(true);
          return;
        }

        if (storesRes.status === 401 || storesRes.status === 403) {
          setAuthRequiredStatus(storesRes.status);
        }
      } catch {
        // نبقى في وضع العرض التجريبي المحلي عند عدم توفر الخادم
      }

      if (cancelled) return;
      const loadedApps = loadVendorApplications();
      const loadedAudit = loadAdminAuditLog();
      setDataSource("demo");
      setApplications(loadedApps);
      setAuditLog(loadedAudit);
      setSelectedId(loadedApps[0]?.id ?? "");
      setNoteDraft(loadedApps[0]?.adminNotes ?? "");
      setHydrated(true);
    };

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshLiveAudit = async (appsList: VendorApplication[]) => {
    try {
      const overviewRes = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!overviewRes.ok) return;
      const overviewBody = (await overviewRes.json()) as {
        data?: {
          recentAuditLogs?: Array<{
            id: string;
            actorLabel: string;
            action: string;
            entityId: string;
            fromStatus: VendorApplicationStatus | null;
            toStatus: VendorApplicationStatus | null;
            note: string | null;
            createdAt: string;
          }>;
        };
      };
      const storeNameById = new Map(appsList.map((a) => [a.id, a.storeName]));
      setAuditLog(
        (overviewBody.data?.recentAuditLogs ?? []).map((entry) => ({
          id: entry.id,
          applicationId: entry.entityId,
          storeName: storeNameById.get(entry.entityId) ?? "System",
          action: entry.action,
          fromStatus: entry.fromStatus ?? undefined,
          toStatus: entry.toStatus ?? undefined,
          note: entry.note ?? "",
          actorLabel: entry.actorLabel,
          createdAt: entry.createdAt,
        }))
      );
    } catch {
      // تجاهل فشل تحديث السجل الثانوي
    }
  };

  const showFeedback = (message: string) => {
    setFeedbackBanner(message);
    setTimeout(() => {
      setFeedbackBanner((current) => (current === message ? null : current));
    }, 3500);
  };

  const counts = useMemo(() => {
    return applications.reduce(
      (acc, app) => {
        acc.total += 1;
        acc[app.status] += 1;
        return acc;
      },
      {
        total: 0,
        PENDING: 0,
        IN_REVIEW: 0,
        NEEDS_INFO: 0,
        APPROVED: 0,
        REJECTED: 0,
      }
    );
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== "ALL" && app.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        app.storeName.toLowerCase().includes(q) ||
        app.city.toLowerCase().includes(q) ||
        app.region.toLowerCase().includes(q) ||
        localizeRegion(app.region, "fr").toLowerCase().includes(q) ||
        app.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery, statusFilter]);

  const selectedApp = useMemo(
    () => applications.find((app) => app.id === selectedId) ?? null,
    [applications, selectedId]
  );

  const handleSelectApp = (app: VendorApplication) => {
    setSelectedId(app.id);
    setNoteDraft(app.adminNotes);
  };

  const handleToggleChecklistItem = async (appId: string, itemId: string) => {
    const target = applications.find((app) => app.id === appId);
    if (!target) return;
    const nextChecklist = {
      ...target.checklist,
      [itemId]: !target.checklist[itemId],
    };

    if (dataSource === "api") {
      setSavingApi(true);
      try {
        const res = await fetch(`/api/admin/stores/${appId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ checklist: nextChecklist }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as {
            error?: { message?: string };
          };
          showFeedback(
            err.error?.message ??
              (isFr
                ? "Impossible d'enregistrer cet élément de vérification."
                : "تعذر حفظ بند التحقق في الخادم.")
          );
          return;
        }
        const now = new Date().toISOString();
        const updatedApps = applications.map((app) =>
          app.id === appId
            ? { ...app, checklist: nextChecklist, updatedAt: now }
            : app
        );
        setApplications(updatedApps);
        void refreshLiveAudit(updatedApps);
        return;
      } catch {
        showFeedback(
          isFr
            ? "Connexion au serveur impossible pour enregistrer la vérification."
            : "تعذر الاتصال بالخادم لتحديث بند التحقق."
        );
        return;
      } finally {
        setSavingApi(false);
      }
    }

    const now = new Date().toISOString();
    const updatedApps = applications.map((app) =>
      app.id === appId
        ? { ...app, checklist: nextChecklist, updatedAt: now }
        : app
    );
    setApplications(updatedApps);
    saveVendorApplications(updatedApps);
  };

  const handleSaveNoteOnly = async () => {
    if (!selectedApp) return;

    if (dataSource === "api") {
      setSavingApi(true);
      try {
        const res = await fetch(`/api/admin/stores/${selectedApp.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminNotes: noteDraft.trim() }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as {
            error?: { message?: string };
          };
          showFeedback(
            err.error?.message ??
              (isFr
                ? "Impossible d'enregistrer la note sur le serveur."
                : "تعذر حفظ الملاحظة في الخادم.")
          );
          return;
        }
        const now = new Date().toISOString();
        const updatedApps = applications.map((app) =>
          app.id === selectedApp.id
            ? { ...app, adminNotes: noteDraft.trim(), updatedAt: now }
            : app
        );
        setApplications(updatedApps);
        void refreshLiveAudit(updatedApps);
        showFeedback(
          isFr
            ? "Notes de révision enregistrées en base de données."
            : "تم حفظ ملاحظات المراجعة في قاعدة البيانات."
        );
        return;
      } catch {
        showFeedback(
          isFr
            ? "Connexion au serveur impossible."
            : "تعذر الاتصال بالخادم لحفظ الملاحظة."
        );
        return;
      } finally {
        setSavingApi(false);
      }
    }

    const now = new Date().toISOString();
    const updatedApps = applications.map((app) =>
      app.id === selectedApp.id
        ? { ...app, adminNotes: noteDraft.trim(), updatedAt: now }
        : app
    );
    setApplications(updatedApps);
    saveVendorApplications(updatedApps);

    const updatedAudit = appendAuditEntry({
      applicationId: selectedApp.id,
      storeName: selectedApp.storeName,
      action: isFr ? "Mise à jour des notes" : "تحديث ملاحظات المراجعة",
      note:
        noteDraft.trim() ||
        (isFr ? "Note effacée." : "تم مسح الملاحظة."),
    });
    setAuditLog(updatedAudit);
    showFeedback(
      isFr
        ? "Notes de révision enregistrées localement."
        : "تم حفظ ملاحظات المراجعة محلياً."
    );
  };

  const handleStatusChange = async (nextStatus: VendorApplicationStatus) => {
    if (!selectedApp) return;
    const progress = getChecklistProgress(selectedApp.checklist);
    if (nextStatus === "APPROVED" && !progress.allRequiredDone) {
      showFeedback(
        isFr
          ? `Impossible d'approuver avant de valider tous les points obligatoires (${progress.requiredCompleted}/${progress.requiredTotal}).`
          : `لا يمكن اعتماد الموافقة الأولية قبل استكمال البنود الإلزامية (${progress.requiredCompleted}/${progress.requiredTotal}).`
      );
      return;
    }

    const statusLabel = getApplicationStatusMeta(nextStatus, locale).shortLabel;

    if (dataSource === "api") {
      setSavingApi(true);
      try {
        const res = await fetch(`/api/admin/stores/${selectedApp.id}/approve`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            decision: nextStatus,
            adminNotes: noteDraft.trim(),
            checklist: selectedApp.checklist,
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as {
            error?: { message?: string };
          };
          showFeedback(
            err.error?.message ??
              (isFr
                ? "Impossible de mettre à jour le statut sur le serveur."
                : "تعذر تحديث حالة الطلب في الخادم.")
          );
          return;
        }
        const now = new Date().toISOString();
        const updatedApps = applications.map((app) =>
          app.id === selectedApp.id
            ? {
                ...app,
                status: nextStatus,
                adminNotes: noteDraft.trim(),
                updatedAt: now,
              }
            : app
        );
        setApplications(updatedApps);
        void refreshLiveAudit(updatedApps);
        showFeedback(
          isFr
            ? `Décision « ${statusLabel} » enregistrée en base de données.`
            : `تم حفظ القرار «${statusLabel}» في قاعدة البيانات.`
        );
        return;
      } catch {
        showFeedback(
          isFr
            ? "Connexion au serveur impossible."
            : "تعذر الاتصال بالخادم لتحديث الحالة."
        );
        return;
      } finally {
        setSavingApi(false);
      }
    }

    const now = new Date().toISOString();
    const previousStatus = selectedApp.status;
    const updatedApps = applications.map((app) =>
      app.id === selectedApp.id
        ? {
            ...app,
            status: nextStatus,
            adminNotes: noteDraft.trim(),
            updatedAt: now,
          }
        : app
    );
    setApplications(updatedApps);
    saveVendorApplications(updatedApps);

    const updatedAudit = appendAuditEntry({
      applicationId: selectedApp.id,
      storeName: selectedApp.storeName,
      action: isFr
        ? `Statut changé en « ${statusLabel} »`
        : `تغيير الحالة إلى «${statusLabel}»`,
      fromStatus: previousStatus,
      toStatus: nextStatus,
      note:
        noteDraft.trim() ||
        (isFr
          ? `Mise à jour du statut via la modération (${progress.completed}/${progress.total} points validés).`
          : `تحديث حالة الطلب عبر لوحة المراجعة (${progress.completed}/${progress.total} بنود مكتملة).`),
    });
    setAuditLog(updatedAudit);
    showFeedback(
      isFr
        ? `Statut de la demande mis à jour : « ${statusLabel} ».`
        : `تم تحديث حالة الطلب إلى «${statusLabel}».`
    );
  };

  const handleResetDemo = () => {
    if (dataSource === "api") return;
    const reset = resetDemoOnboardingData();
    setApplications(reset.applications);
    setAuditLog(reset.auditLog);
    setSelectedId(reset.applications[0]?.id ?? "");
    setNoteDraft(reset.applications[0]?.adminNotes ?? "");
    setStatusFilter("ALL");
    setSearchQuery("");
    showFeedback(
      isFr
        ? "Données de démonstration réinitialisées."
        : "تمت إعادة ضبط البيانات التجريبية إلى الحالة الأولية."
    );
  };

  const handleCopyChecklist = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(buildChecklistCopyText(locale));
      setChecklistCopied(true);
      setTimeout(() => setChecklistCopied(false), 2500);
    } catch {
      setChecklistCopied(false);
    }
  };

  const selectedCategoryName = selectedApp
    ? localizeCategoryBySlug(
        selectedApp.primaryCategorySlug,
        selectedApp.primaryCategorySlug,
        locale
      )
    : "";
  const selectedProgress = selectedApp
    ? getChecklistProgress(selectedApp.checklist)
    : null;

  const authRequiredText =
    authRequiredStatus === 401
      ? isFr
        ? "La base de données est connectée, mais l'accès aux vraies données admin nécessite une connexion ADMIN. Aperçu local affiché."
        : "قاعدة البيانات مربوطة لكن الوصول لبيانات الإدارة الحقيقية يتطلب تسجيل الدخول بحساب Admin. نعرض الآن المعاينة التجريبية المحلية."
      : authRequiredStatus === 403
        ? isFr
          ? "Votre compte actuel ne dispose pas des droits Admin. Aperçu local affiché."
          : "حسابك الحالي لا يملك صلاحية Admin لعرض الطلبات الحقيقية. نعرض الآن المعاينة التجريبية المحلية."
        : null;

  return (
    <div className="space-y-6">
      {dataSource === "api" ? (
        <div className="rounded-2xl border border-olive/30 bg-olive-light p-4 text-olive">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="space-y-1 text-sm leading-relaxed">
              <p className="font-bold">
                {isFr ? (
                  <>
                    Connecté à <span dir="ltr">PostgreSQL</span> (enregistrement réel)
                  </>
                ) : (
                  <>
                    متصل بقاعدة البيانات <span dir="ltr">PostgreSQL</span> (حفظ فعلي)
                  </>
                )}
              </p>
              <p className="text-xs sm:text-sm">
                {isFr ? (
                  <>
                    Toutes les modifications et approbations sont enregistrées sur le
                    serveur et journalisées dans <span dir="ltr">AuditLog</span> avec
                    contrôle <span dir="ltr">RBAC</span>.
                  </>
                ) : (
                  <>
                    جميع التعديلات وقرارات الموافقة تُحفظ في الخادم وتسجّل في جدول{" "}
                    <span dir="ltr">AuditLog</span> مع حماية{" "}
                    <span dir="ltr">RBAC</span>.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-amber-950">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div className="space-y-1 text-sm leading-relaxed">
                <p className="font-bold">
                  {authRequiredText
                    ? isFr
                      ? "Connexion Admin requise pour les données réelles"
                      : "تسجيل دخول Admin مطلوب للبيانات الحقيقية"
                    : isFr
                      ? "Mode démonstration uniquement — base de données non connectée"
                      : "وضع العرض التجريبي فقط — قاعدة البيانات غير مربوطة بعد"}
                </p>
                <p className="text-amber-900">
                  {authRequiredText ??
                    (isFr ? (
                      <>
                        Toutes les modifications sont enregistrées temporairement dans
                        votre navigateur (<span dir="ltr">localStorage</span>). Dès
                        que <span dir="ltr">DATABASE_URL</span> et{" "}
                        <span dir="ltr">AUTH_SECRET</span> sont configurés avec un
                        compte <span dir="ltr">ADMIN</span>, ce tableau utilisera{" "}
                        <span dir="ltr">PostgreSQL</span>.
                      </>
                    ) : (
                      <>
                        جميع التعديلات تُحفظ مؤقتاً داخل متصفحك (
                        <span dir="ltr">localStorage</span>). فور ربط{" "}
                        <span dir="ltr">DATABASE_URL</span> و
                        <span dir="ltr">AUTH_SECRET</span> وتسجيل الدخول بحساب{" "}
                        <span dir="ltr">ADMIN</span> ستعمل اللوحة مباشرة على{" "}
                        <span dir="ltr">PostgreSQL</span>.
                      </>
                    ))}
                </p>
              </div>
            </div>

            <Link
              href="/login"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-ink px-4 text-xs font-semibold text-sand-50 hover:bg-clay"
            >
              {isFr ? "Se connecter" : "تسجيل الدخول"}
            </Link>
          </div>
        </div>
      )}

      {/* إحصائيات مختصرة */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: isFr ? "Total demandes" : "إجمالي الطلبات",
            value: counts.total,
            tone: "text-ink",
          },
          {
            label: isFr ? "Nouveau / En révision" : "جديد / قيد المراجعة",
            value: counts.PENDING + counts.IN_REVIEW,
            tone: "text-clay-dark",
          },
          {
            label: isFr ? "À compléter" : "يحتاج توضيح",
            value: counts.NEEDS_INFO,
            tone: "text-amber-800",
          },
          {
            label: isFr ? "Pré-approuvés" : "مقبول أولياً",
            value: counts.APPROVED,
            tone: "text-olive",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-sand-200 bg-white p-4"
          >
            <p className="text-xs font-medium text-ink-soft">{stat.label}</p>
            <p className={`mt-1 text-2xl font-bold ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* شريط التبويبات */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={
            isFr ? "Sections de l'administration" : "أقسام لوحة الإدارة"
          }
          className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto pb-1"
        >
          {[
            {
              id: "applications" as const,
              label: isFr
                ? `Demandes vendeurs (${counts.total})`
                : `طلبات البائعين (${counts.total})`,
              icon: Store,
            },
            {
              id: "products" as const,
              label: isFr ? "Revue produits" : "مراجعة المنتجات",
              icon: Package,
            },
            {
              id: "orders" as const,
              label: isFr ? "Commandes (COD)" : "الطلبات (COD)",
              icon: ClipboardList,
            },
            {
              id: "checklist" as const,
              label: isFr ? "Liste terrain" : "قائمة التحقق الميدانية",
              icon: ClipboardCheck,
            },
            {
              id: "audit" as const,
              label: isFr
                ? `Journal (${auditLog.length})`
                : `سجل العمليات (${auditLog.length})`,
              icon: History,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`admin-tab-${tab.id}`}
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                  active
                    ? "border-ink bg-ink text-sand-50"
                    : "border-sand-200 bg-white text-ink-muted hover:border-sand-300 hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {dataSource === "demo" && (
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3.5 text-xs font-medium text-ink-muted transition-colors hover:border-sand-300 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>
              {isFr
                ? "Réinitialiser la démo"
                : "إعادة ضبط البيانات التجريبية"}
            </span>
          </button>
        )}
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-olive/30 bg-olive-light px-4 py-3 text-sm font-medium text-olive"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {!hydrated && (
        <p className="text-xs text-ink-soft">
          {isFr
            ? "Chargement des données de modération..."
            : "جاري تحميل بيانات المراجعة المحلية..."}
        </p>
      )}

      {activeTab === "applications" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  type="search"
                  id="admin-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isFr
                      ? "Rechercher par nom, ville ou référence..."
                      : "ابحث بالاسم، المدينة أو الرقم المرجعي..."
                  }
                  className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 pe-3 ps-10 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none"
                />
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                {(
                  [
                    { key: "ALL", label: isFr ? "Tous" : "الكل" },
                    {
                      key: "PENDING",
                      label: getApplicationStatusMeta("PENDING", locale).shortLabel,
                    },
                    {
                      key: "IN_REVIEW",
                      label: getApplicationStatusMeta("IN_REVIEW", locale)
                        .shortLabel,
                    },
                    {
                      key: "NEEDS_INFO",
                      label: getApplicationStatusMeta("NEEDS_INFO", locale)
                        .shortLabel,
                    },
                    {
                      key: "APPROVED",
                      label: getApplicationStatusMeta("APPROVED", locale)
                        .shortLabel,
                    },
                    {
                      key: "REJECTED",
                      label: getApplicationStatusMeta("REJECTED", locale)
                        .shortLabel,
                    },
                  ] as const
                ).map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => setStatusFilter(filter.key)}
                    className={`min-h-[34px] shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
                      statusFilter === filter.key
                        ? "bg-clay text-white"
                        : "bg-sand-100 text-ink-muted hover:text-ink"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredApplications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-ink-muted">
                {isFr
                  ? "Aucune demande ne correspond à la recherche ou au filtre."
                  : "لا توجد طلبات مطابقة للبحث أو الفلتر الحالي."}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredApplications.map((app) => {
                  const meta = getApplicationStatusMeta(app.status, locale);
                  const prog = getChecklistProgress(app.checklist);
                  const active = app.id === selectedId;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => handleSelectApp(app)}
                      className={`w-full rounded-2xl border p-4 text-start transition-colors ${
                        active
                          ? "border-clay bg-white shadow-soft"
                          : "border-sand-200 bg-white hover:border-sand-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-ink">{app.storeName}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>
                              {app.city} · {localizeRegion(app.region, locale)}
                            </span>
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.shortLabel}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                        <span dir="ltr" className="font-mono">
                          {app.referenceCode}
                        </span>
                        <span>
                          {isFr ? "Vérif. :" : "التحقق:"} {prog.completed}/
                          {prog.total}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <Link
              href="/vendor"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-sand-300 bg-sand-100/70 px-4 text-sm font-medium text-ink transition-colors hover:bg-sand-100"
            >
              <span>
                {isFr
                  ? "Tester l'ajout via le formulaire vendeur (/vendor)"
                  : "تجربة إضافة طلب من نموذج البائع (/vendor)"}
              </span>
              <ForwardArrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            {!selectedApp || !selectedProgress ? (
              <div className="rounded-3xl border border-sand-200 bg-white p-8 text-center text-sm text-ink-muted">
                {isFr
                  ? "Sélectionnez une demande dans la liste pour afficher ses détails et la vérification terrain."
                  : "اختر طلباً من القائمة لعرض تفاصيله وقائمة التحقق الميدانية."}
              </div>
            ) : (
              <article className="space-y-6 rounded-3xl border border-sand-200 bg-white p-5 shadow-soft sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand-200 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        dir="ltr"
                        className="rounded-lg bg-sand-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted"
                      >
                        {selectedApp.referenceCode}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                        {selectedApp.kind === "COOPERATIVE" ? (
                          <>
                            <Users className="h-3 w-3" />
                            {isFr ? "Coopérative" : "تعاونية"}
                          </>
                        ) : (
                          <>
                            <Store className="h-3 w-3" />
                            {isFr ? "Artisan indépendant" : "حرفي مستقل"}
                          </>
                        )}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-ink">
                      {selectedApp.storeName}
                    </h2>
                    <p className="text-xs text-ink-soft">
                      {isFr ? "Créée le :" : "تاريخ الإنشاء:"}{" "}
                      {formatDateShort(
                        selectedApp.createdAt,
                        localeMeta.intlLocale
                      )}
                    </p>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      getApplicationStatusMeta(selectedApp.status, locale)
                        .badgeClass
                    }`}
                  >
                    {
                      getApplicationStatusMeta(selectedApp.status, locale)
                        .label
                    }
                  </span>
                </div>

                <dl className="grid grid-cols-1 gap-3 rounded-2xl bg-sand-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-ink-soft">
                      {isFr ? "Responsable" : "المسؤول"}
                    </dt>
                    <dd className="font-semibold text-ink">
                      {selectedApp.contactName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-soft">
                      {isFr
                        ? "Numéro WhatsApp (démo)"
                        : "رقم واتساب (تجريبي)"}
                    </dt>
                    <dd
                      dir="ltr"
                      className="text-start font-mono font-semibold text-ink"
                    >
                      {selectedApp.whatsappPhone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-soft">
                      {isFr ? "Ville et région" : "المدينة والجهة"}
                    </dt>
                    <dd className="font-medium text-ink">
                      {selectedApp.city} —{" "}
                      {localizeRegion(selectedApp.region, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-soft">
                      {isFr ? "Catégorie principale" : "التصنيف الأساسي"}
                    </dt>
                    <dd className="font-medium text-ink">
                      {selectedCategoryName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-soft">
                      {isFr ? "Nombre estimé de produits" : "عدد المنتجات التقريبي"}
                    </dt>
                    <dd className="font-medium text-ink">
                      {selectedApp.productCountEstimate}{" "}
                      {isFr ? "produits" : "منتج"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-soft">
                      {isFr ? "Fourchette de prix" : "نطاق الأسعار"}
                    </dt>
                    <dd className="font-medium text-ink">
                      {selectedApp.priceRangeNote ||
                        (isFr ? "Non précisé" : "غير محدد بعد")}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-1.5 text-sm">
                  <h3 className="font-bold text-ink">
                    {isFr
                      ? "Présentation des produits et histoire"
                      : "نبذة عن المنتجات والقصة"}
                  </h3>
                  <p className="leading-relaxed text-ink-muted">
                    {selectedApp.story}
                  </p>
                </div>

                <div className="space-y-3 border-t border-sand-200 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-ink">
                      {isFr
                        ? "Vérification terrain pour cette demande"
                        : "التحقق الميداني لهذا الطلب"}
                    </h3>
                    <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-ink">
                      {isFr ? "Points obligatoires :" : "البنود الإلزامية:"}{" "}
                      {selectedProgress.requiredCompleted}/
                      {selectedProgress.requiredTotal}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {FIELD_VERIFICATION_CHECKLIST.map((rawItem) => {
                      const item = localizeChecklistItem(rawItem, locale);
                      const checked = Boolean(selectedApp.checklist[item.id]);
                      return (
                        <label
                          key={item.id}
                          className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-2xl border p-3 transition-colors ${
                            checked
                              ? "border-olive/30 bg-olive-light/50"
                              : "border-sand-200 bg-sand-50/60 hover:bg-sand-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              handleToggleChecklistItem(selectedApp.id, item.id)
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-olive"
                          />
                          <div className="space-y-0.5 text-sm">
                            <p className="flex flex-wrap items-center gap-1.5 font-semibold text-ink">
                              <span>{item.label}</span>
                              {item.requiredForApproval ? (
                                <span className="rounded bg-clay-light px-1.5 py-0.5 text-[10px] font-semibold text-clay-dark">
                                  {isFr ? "Obligatoire" : "إلزامي"}
                                </span>
                              ) : (
                                <span className="rounded bg-sand-200/80 px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                                  {item.phaseNote ??
                                    (isFr ? "Optionnel" : "اختياري")}
                                </span>
                              )}
                            </p>
                            <p className="text-xs leading-relaxed text-ink-muted">
                              {item.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {!selectedProgress.allRequiredDone && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        {isFr
                          ? `Complétez tous les points obligatoires (${selectedProgress.requiredCompleted}/${selectedProgress.requiredTotal}) avant d'activer « Pré-approuvé » pour garantir la qualité du marché.`
                          : `أكمل جميع البنود الإلزامية (${selectedProgress.requiredCompleted}/${selectedProgress.requiredTotal}) قبل تفعيل «موافقة أولية» لحماية جودة السوق ومصداقيته.`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3 border-t border-sand-200 pt-5">
                  <label
                    htmlFor="admin-decision-notes"
                    className="block text-sm font-bold text-ink"
                  >
                    {isFr
                      ? "Notes de révision interne"
                      : "ملاحظات المراجعة الداخلية"}
                  </label>
                  <textarea
                    id="admin-decision-notes"
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={
                      isFr
                        ? "Notez vos échanges WhatsApp, la qualité des photos ou les éléments manquants..."
                        : "سجل ملاحظات الاتصال عبر واتساب، حالة الصور، أو ما ينقص لإتمام القبول..."
                    }
                    className="w-full rounded-xl border border-sand-300 bg-sand-50/50 p-3 text-sm leading-relaxed text-ink focus:border-clay focus:bg-white focus:outline-none"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={savingApi}
                      onClick={() => void handleStatusChange("APPROVED")}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                        selectedProgress.allRequiredDone
                          ? "bg-olive text-white hover:opacity-90"
                          : "cursor-not-allowed bg-sand-200 text-ink-soft"
                      }`}
                    >
                      {isFr ? "Pré-approuver" : "موافقة أولية"}
                    </button>

                    <button
                      type="button"
                      disabled={savingApi}
                      onClick={() => void handleStatusChange("IN_REVIEW")}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-clay/40 bg-clay-light px-4 text-sm font-semibold text-clay-dark transition-colors hover:bg-clay hover:text-white disabled:opacity-60"
                    >
                      {isFr ? "En révision" : "قيد المراجعة"}
                    </button>

                    <button
                      type="button"
                      disabled={savingApi}
                      onClick={() => void handleStatusChange("NEEDS_INFO")}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-amber-300 bg-amber-50 px-4 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-60"
                    >
                      {isFr ? "Demander des précisions" : "طلب توضيح"}
                    </button>

                    <button
                      type="button"
                      disabled={savingApi}
                      onClick={() => void handleStatusChange("REJECTED")}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60"
                    >
                      {isFr ? "Refuser" : "رفض حالياً"}
                    </button>

                    <button
                      type="button"
                      disabled={savingApi}
                      onClick={() => void handleSaveNoteOnly()}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-sand-300 bg-white px-4 text-sm font-medium text-ink transition-colors hover:bg-sand-100 disabled:opacity-60"
                    >
                      {isFr ? "Enregistrer la note" : "حفظ الملاحظة فقط"}
                    </button>
                  </div>

                  {feedbackBanner && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex items-center gap-2 rounded-xl border border-olive/30 bg-olive-light px-3.5 py-2.5 text-xs font-medium text-olive"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{feedbackBanner}</span>
                    </div>
                  )}
                </div>
              </article>
            )}
          </div>
        </div>
      )}

      {activeTab === "checklist" && (
        <section className="rounded-3xl border border-sand-200 bg-white p-5 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-200 pb-5">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-ink">
                {isFr
                  ? "Liste de vérification terrain pour les 5 à 10 premières coopératives"
                  : "قائمة التحقق الميدانية لأول 5 إلى 10 تعاونيات"}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                {isFr ? (
                  <>
                    Utilisez cette liste lors de vos visites ou échanges WhatsApp
                    avant toute publication. Version détaillée dans{" "}
                    <span dir="ltr" className="font-mono text-xs">
                      company-brain/operations/cooperative-onboarding-checklist.md
                    </span>
                    .
                  </>
                ) : (
                  <>
                    استخدم هذه القائمة أثناء زياراتك أو تواصلك عبر واتساب مع أول
                    البائعين للتأكد من الجاهزية قبل نشر أي منتج. النسخة المفصلة
                    موجودة داخل{" "}
                    <span dir="ltr" className="font-mono text-xs">
                      company-brain/operations/cooperative-onboarding-checklist.md
                    </span>
                    .
                  </>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyChecklist}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay"
            >
              {checklistCopied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{isFr ? "Liste copiée" : "تم نسخ القائمة"}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>
                    {isFr ? "Copier la liste" : "نسخ القائمة لهاتفك"}
                  </span>
                </>
              )}
            </button>
          </div>

          <ol className="mt-6 space-y-3">
            {FIELD_VERIFICATION_CHECKLIST.map((rawItem, idx) => {
              const item = localizeChecklistItem(rawItem, locale);
              return (
                <li
                  key={item.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-sand-200 bg-sand-50/70 p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sand-200 bg-white text-xs font-bold text-clay">
                    {idx + 1}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-ink">
                        {item.label}
                      </h3>
                      {item.requiredForApproval ? (
                        <span className="rounded-full bg-clay-light px-2 py-0.5 text-[10px] font-semibold text-clay-dark">
                          {isFr
                            ? "Obligatoire avant publication"
                            : "إلزامي قبل النشر"}
                        </span>
                      ) : (
                        <span className="rounded-full bg-sand-200 px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                          {item.phaseNote ?? (isFr ? "Recommandé" : "مستحسن")}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {activeTab === "products" && (
        <AdminProductsPanel
          dataSource={dataSource}
          onAuditChanged={() => void refreshLiveAudit(applications)}
        />
      )}

      {activeTab === "orders" && (
        <AdminOrdersPanel
          dataSource={dataSource}
          onAuditChanged={() => void refreshLiveAudit(applications)}
        />
      )}

      {activeTab === "audit" && (
        <section className="rounded-3xl border border-sand-200 bg-white p-5 shadow-soft sm:p-8">
          <div className="mb-5 space-y-1 border-b border-sand-200 pb-4">
            <h2 className="text-xl font-bold text-ink">
              {isFr ? (
                <>
                  Journal des opérations administratives (
                  <span dir="ltr">AuditLog</span>
                  {dataSource === "api" ? " en direct" : " démo"})
                </>
              ) : (
                <>
                  سجل العمليات الإدارية (<span dir="ltr">AuditLog</span>
                  {dataSource === "api" ? " الحي" : " تجريبي"})
                </>
              )}
            </h2>
            <p className="text-sm text-ink-muted">
              {dataSource === "api" ? (
                isFr ? (
                  <>
                    Affiche les 20 dernières actions enregistrées dans la table{" "}
                    <span dir="ltr">AuditLog</span> de{" "}
                    <span dir="ltr">PostgreSQL</span>.
                  </>
                ) : (
                  <>
                    يعرض أحدث 20 عملية مسجلة فعلياً داخل جدول{" "}
                    <span dir="ltr">AuditLog</span> في{" "}
                    <span dir="ltr">PostgreSQL</span>.
                  </>
                )
              ) : isFr ? (
                <>
                  Trace chaque modification locale en mode démo. Une fois{" "}
                  <span dir="ltr">PostgreSQL</span> connecté avec un compte{" "}
                  <span dir="ltr">ADMIN</span>, les données proviennent de{" "}
                  <span dir="ltr">AuditLog</span>.
                </>
              ) : (
                <>
                  يسجّل كل تغيير محلي في وضع العرض التجريبي. عند ربط{" "}
                  <span dir="ltr">PostgreSQL</span> وتسجيل الدخول بحساب{" "}
                  <span dir="ltr">ADMIN</span> تُقرأ البيانات من جدول{" "}
                  <span dir="ltr">AuditLog</span> الحي.
                </>
              )}
            </p>
          </div>

          {auditLog.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              {isFr
                ? "Aucune opération enregistrée pour le moment."
                : "لا توجد عمليات مسجلة بعد."}
            </p>
          ) : (
            <ul className="space-y-3">
              {auditLog.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-sand-200 bg-sand-50/70 p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-ink">{entry.action}</p>
                    <span className="text-xs text-ink-soft">
                      {formatDateShort(entry.createdAt, localeMeta.intlLocale)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-clay-dark">
                    {entry.storeName} · {entry.actorLabel}
                  </p>
                  <p className="mt-1.5 leading-relaxed text-ink-muted">
                    {entry.note}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
