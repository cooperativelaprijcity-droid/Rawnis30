import type { UserRole } from "@/lib/rbac";
import { isAdminRole } from "@/lib/rbac";

export const ORDER_STATUS_VALUES = [
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUS_VALUES)[number];

/**
 * انتقالات حالة الطلب المسموح بها للبائع (VENDOR):
 * يبدأ عمل البائع بعد تأكيد الإدارة للطلب (CONFIRMED -> PREPARING -> SHIPPED).
 */
const VENDOR_ALLOWED_TRANSITIONS: Partial<
  Record<OrderStatusValue, readonly OrderStatusValue[]>
> = {
  CONFIRMED: ["PREPARING"],
  PREPARING: ["SHIPPED"],
};

/**
 * انتقالات حالة الطلب المسموح بها للإدارة (ADMIN / SUPER_ADMIN).
 */
const ADMIN_ALLOWED_TRANSITIONS: Record<
  OrderStatusValue,
  readonly OrderStatusValue[]
> = {
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(params: {
  role: UserRole;
  fromStatus: OrderStatusValue;
  toStatus: OrderStatusValue;
}): boolean {
  const { role, fromStatus, toStatus } = params;
  if (fromStatus === toStatus) return false;

  if (isAdminRole(role)) {
    return ADMIN_ALLOWED_TRANSITIONS[fromStatus].includes(toStatus);
  }

  if (role === "VENDOR") {
    const allowed = VENDOR_ALLOWED_TRANSITIONS[fromStatus] ?? [];
    return allowed.includes(toStatus);
  }

  return false;
}
