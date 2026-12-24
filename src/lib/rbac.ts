/**
 * نظام الصلاحيات (RBAC — Role-Based Access Control) لمنصة Rawnis30.
 * متوافق تماماً مع تعداد UserRole داخل prisma/schema.prisma.
 * التحقق يتم دائماً في الخادم (Server) وليس في الواجهة فقط.
 */
export const USER_ROLES = [
  "CUSTOMER",
  "VENDOR",
  "ADMIN",
  "SUPER_ADMIN",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface SessionUser {
  userId: string;
  role: UserRole;
  name: string;
  email: string | null;
}

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

export function hasRole(
  userRole: UserRole,
  allowedRoles: readonly UserRole[]
): boolean {
  return allowedRoles.includes(userRole);
}

export function isAdminRole(role: UserRole): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function canApplyAsVendor(role: UserRole): boolean {
  return hasRole(role, ["CUSTOMER", "VENDOR", "ADMIN", "SUPER_ADMIN"]);
}

export function canAccessOrder(
  user: Pick<SessionUser, "userId" | "role">,
  orderCustomerId: string | null
): boolean {
  if (isAdminRole(user.role)) return true;
  return Boolean(orderCustomerId && orderCustomerId === user.userId);
}

export function canManageStore(
  user: Pick<SessionUser, "userId" | "role">,
  storeOwnerId: string | null
): boolean {
  if (isAdminRole(user.role)) return true;
  return Boolean(
    user.role === "VENDOR" && storeOwnerId && storeOwnerId === user.userId
  );
}
