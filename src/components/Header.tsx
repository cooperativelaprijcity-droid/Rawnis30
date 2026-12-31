"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";
import { useCart } from "@/modules/cart/cart-context";
import { useLocale } from "@/modules/i18n/locale-context";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface CurrentUser {
  id: string;
  name: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN" | "SUPER_ADMIN";
}

export function Header() {
  const router = useRouter();
  const { totalCount } = useCart();
  const { t } = useLocale();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadSession = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) {
          setUser(null);
          return;
        }
        const body = (await res.json().catch(() => ({}))) as {
          data?: { user?: CurrentUser };
        };
        setUser(body.data?.user ?? null);
      } catch {
        if (!cancelled) setUser(null);
      }
    };

    void loadSession();

    const handleAuthChanged = () => {
      void loadSession();
    };
    window.addEventListener("rawnis30:auth-changed", handleAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("rawnis30:auth-changed", handleAuthChanged);
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      window.dispatchEvent(new Event("rawnis30:auth-changed"));
      router.refresh();
      router.push("/");
    } catch {
      // تجاهل خطأ الشبكة المؤقت
    } finally {
      setLoggingOut(false);
    }
  };

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const isVendor = user?.role === "VENDOR";

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        {/* الشعار */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-ink transition-opacity hover:opacity-80"
          aria-label={t.brand.homeAriaLabel}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-clay text-sand-50">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M5 20V11a7 7 0 0 1 14 0v9" />
              <path d="M9 20v-5a3 3 0 0 1 6 0v5" />
              <path d="M3 20h18" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight" dir="ltr">
              Rawnis30
            </span>
            <span className="hidden text-[11px] font-medium text-ink-soft sm:inline">
              {t.brand.tagline}
            </span>
          </span>
        </Link>

        {/* روابط سطح المكتب */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-ink-muted md:flex">
          <Link href="/#catalog" className="transition-colors hover:text-ink">
            {t.header.products}
          </Link>
          <Link href="/#cooperatives" className="transition-colors hover:text-ink">
            {t.header.cooperatives}
          </Link>
          <Link href="/#how-it-works" className="transition-colors hover:text-ink">
            {t.header.howItWorks}
          </Link>
        </nav>

        {/* أزرار سريعة */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher />

          {!user && (
            <Link
              href="/vendor"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-4 text-sm font-medium text-ink transition-colors hover:border-sand-300 hover:bg-sand-100 md:inline-flex"
            >
              <Store className="h-4 w-4 text-clay" />
              <span>{t.header.joinAsVendor}</span>
            </Link>
          )}

          {user && isAdmin && (
            <Link
              href="/admin"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clay/30 bg-white px-3 text-xs font-semibold text-clay transition-colors hover:bg-clay hover:text-white sm:px-3.5 sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">{t.header.admin}</span>
            </Link>
          )}

          {user && (isVendor || user.role === "CUSTOMER") && (
            <Link
              href="/vendor/dashboard"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay sm:px-3.5 sm:text-sm"
            >
              <LayoutDashboard className="h-4 w-4 text-clay" />
              <span className="hidden sm:inline">
                {isVendor ? t.header.vendorDashboard : t.header.myVendorApplication}
              </span>
            </Link>
          )}

          {user && (
            <Link
              href="/orders"
              aria-label={t.header.myOrders}
              title={t.header.myOrders}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-sand-200 bg-white text-ink transition-colors hover:border-clay hover:text-clay"
            >
              <ClipboardList className="h-4 w-4" />
            </Link>
          )}

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label={t.header.logoutAria(user.name)}
              title={t.header.logoutTitle(user.name)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-sand-200 bg-white text-ink transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/login"
              aria-label={t.header.login}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-sand-200 bg-white text-ink transition-colors hover:border-sand-300 hover:bg-sand-100"
            >
              <UserRound className="h-4 w-4" />
            </Link>
          )}

          <Link
            href="/cart"
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full bg-ink px-3.5 text-sm font-medium text-sand-50 transition-colors hover:bg-clay sm:px-4"
            aria-label={t.header.cartAria(totalCount)}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t.header.cart}</span>
            {totalCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-clay px-1.5 text-[11px] font-bold text-white">
                {totalCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
