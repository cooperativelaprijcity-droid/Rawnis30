"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Grid2x2, Home, ShoppingBag } from "lucide-react";
import { useCart } from "@/modules/cart/cart-context";
import { useLocale } from "@/modules/i18n/locale-context";

export function MobileNav() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const { t } = useLocale();

  const items = [
    { href: "/", label: t.mobileNav.home, icon: Home, active: pathname === "/" },
    {
      href: "/#catalog",
      label: t.mobileNav.products,
      icon: Grid2x2,
      active: pathname.startsWith("/products") || pathname.startsWith("/stores"),
    },
    {
      href: "/cart",
      label: t.mobileNav.cart,
      icon: ShoppingBag,
      active: pathname === "/cart",
      badge: totalCount,
    },
    {
      href: "/work-with-us",
      label: t.mobileNav.workWithUs,
      icon: Briefcase,
      active: pathname === "/work-with-us" || pathname === "/vendor",
    },
  ];

  return (
    <nav
      aria-label={t.mobileNav.ariaLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors ${
                item.active ? "text-clay" : "text-ink-muted hover:text-ink"
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={item.active ? 2.2 : 1.7} />
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute -start-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
