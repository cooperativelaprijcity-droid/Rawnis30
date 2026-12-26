import {
  ensureDatabaseReady,
  jsonError,
  jsonNotFound,
  jsonOk,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { adminStoreUpdateSchema } from "@/lib/validation";
import {
  evaluateChecklistForApproval,
  mergeVerificationChecklist,
} from "@/modules/vendor-onboarding/admin-review";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(request, ["ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = adminStoreUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { id } = await context.params;
  const prisma = getPrismaClient();

  try {
    const existing = await prisma.store.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        status: true,
        ownerId: true,
        verificationChecklist: true,
        adminNotes: true,
      },
    });

    if (!existing) {
      return jsonNotFound("المتجر أو طلب الانضمام غير موجود.");
    }

    const mergedChecklist = mergeVerificationChecklist(
      existing.verificationChecklist,
      parsed.data.checklist
    );
    const nextStatus = parsed.data.status ?? existing.status;

    if (nextStatus === "APPROVED") {
      const progress = evaluateChecklistForApproval(mergedChecklist);
      if (!progress.allRequiredDone) {
        return jsonError(
          `لا يمكن اعتماد الموافقة قبل استكمال البنود الإلزامية للتحقق الميداني (${progress.requiredCompleted}/${progress.requiredTotal}).`,
          400,
          "CHECKLIST_INCOMPLETE"
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const store = await tx.store.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          verificationChecklist: mergedChecklist,
          ...(parsed.data.adminNotes !== undefined
            ? { adminNotes: parsed.data.adminNotes || null }
            : {}),
          ...(nextStatus === "APPROVED" && existing.status !== "APPROVED"
            ? { verifiedAt: new Date() }
            : {}),
        },
        select: {
          id: true,
          referenceCode: true,
          name: true,
          status: true,
          verificationChecklist: true,
          adminNotes: true,
          verifiedAt: true,
          updatedAt: true,
        },
      });

      if (nextStatus === "APPROVED" && existing.ownerId) {
        await tx.user.updateMany({
          where: { id: existing.ownerId, role: "CUSTOMER" },
          data: { role: "VENDOR" },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: auth.session.userId,
          actorLabel: auth.session.name,
          action:
            parsed.data.status !== undefined
              ? `تحديث حالة المتجر إلى ${nextStatus}`
              : "تحديث بيانات المراجعة الميدانية",
          entityType: "Store",
          entityId: existing.id,
          fromStatus: existing.status,
          toStatus: nextStatus,
          note:
            parsed.data.adminNotes ??
            `تم تحديث سجل المتجر «${existing.name}» من لوحة الإدارة.`,
        },
      });

      return store;
    });

    return jsonOk({ store: updated });
  } catch (error) {
    console.error("PATCH /api/admin/stores/[id] error:", error);
    return jsonError(
      "تعذر تحديث حالة المتجر حالياً.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
