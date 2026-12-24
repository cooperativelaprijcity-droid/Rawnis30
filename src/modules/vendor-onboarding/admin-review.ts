import {
  createEmptyChecklist,
  getChecklistProgress,
} from "./checklist";

/**
 * دمج قائمة التحقق الميدانية المخزنة بصيغة JSON مع التحديث الجديد بشكل آمن.
 */
export function mergeVerificationChecklist(
  existing: unknown,
  patch?: Record<string, boolean>
): Record<string, boolean> {
  const base = createEmptyChecklist();

  if (existing && typeof existing === "object" && !Array.isArray(existing)) {
    for (const [key, value] of Object.entries(existing)) {
      if (key in base && typeof value === "boolean") {
        base[key] = value;
      }
    }
  }

  if (patch) {
    for (const [key, value] of Object.entries(patch)) {
      if (key in base && typeof value === "boolean") {
        base[key] = value;
      }
    }
  }

  return base;
}

export function evaluateChecklistForApproval(checklist: Record<string, boolean>) {
  return getChecklistProgress(checklist);
}
