"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { useCart, type CartItem } from "@/modules/cart/cart-context";
import { useLocale } from "@/modules/i18n/locale-context";

interface AddToCartButtonProps {
  item: Omit<CartItem, "quantity">;
  quantity?: number;
  variant?: "primary" | "compact";
}

export function AddToCartButton({
  item,
  quantity = 1,
  variant = "primary",
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const { t } = useLocale();
  const [added, setAdded] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(item, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={t.product.addAria(item.title)}
        className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-all ${
          added
            ? "bg-olive text-white"
            : "bg-sand-100 text-ink hover:bg-clay hover:text-white"
        }`}
      >
        {added ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span>{t.product.addedCompact}</span>
          </>
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.product.addCompact}</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all sm:w-auto ${
        added
          ? "bg-olive text-white"
          : "bg-ink text-sand-50 hover:bg-clay"
      }`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          <span>{t.product.addedPrimary}</span>
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" />
          <span>{t.product.addPrimary}</span>
        </>
      )}
    </button>
  );
}
