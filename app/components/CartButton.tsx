"use client";

import { useCart } from "./CartProvider";

export default function CartButton() {
  const { cups, isOpen, toggleCart } = useCart();

  return (
    <button
      type="button"
      className="relative inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border-[2px] border-[#f6d36a] px-2.5 text-xs font-semibold text-[#ffe08a] transition-colors hover:text-white sm:px-3 sm:text-sm"
      aria-expanded={isOpen}
      aria-controls="cart-panel"
      aria-label={cups > 0 ? `購物車 ${cups}` : "購物車"}
      onClick={toggleCart}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-4 w-4 fill-none stroke-current stroke-[2]"
      >
        <path d="M6 7h15l-1.4 8.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.6L5.2 4H3" />
        <circle cx="9" cy="20" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="18" cy="20" r="1.3" fill="currentColor" stroke="none" />
      </svg>
      <span className="hidden min-[420px]:inline">購物車</span>
      {cups > 0 ? (
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#ffe08a] px-1.5 text-[11px] font-bold text-[#0d1224]">
          {cups}
        </span>
      ) : null}
    </button>
  );
}
