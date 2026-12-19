"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "../lib/price";
import { useCart } from "./CartProvider";

export default function CartPanel() {
  const { items, cups, totalLabel, isOpen, closeCart, setCups, remove } =
    useCart();
  const [checkoutError, setCheckoutError] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  async function startCheckout() {
    setCheckoutError("");
    setCheckingOut(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            unitPrice: item.unitPrice,
            cups: item.cups,
          })),
        }),
      });
      const payload = (await response.json()) as { url?: string; error?: string };

      if (response.status === 401) {
        setCheckoutError("Please log in before checkout.");
        return;
      }

      if (!response.ok || !payload.url) {
        setCheckoutError(payload.error ?? "Could not start Stripe Checkout");
        return;
      }

      window.location.assign(payload.url);
    } catch {
      setCheckoutError("Could not start Stripe Checkout");
    } finally {
      setCheckingOut(false);
    }
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeCart, isOpen]);

  return (
    <aside
      id="cart-panel"
      aria-label="購物車"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`z-50 h-screen shrink-0 overflow-hidden bg-[#2f3950] transition-[width,border-width] duration-300 ${
        isOpen
          ? "fixed inset-0 w-full border-l-0 sm:sticky sm:top-0 sm:w-80 sm:border-l sm:border-white/8"
          : "sticky top-0 w-0 border-l-0"
      }`}
    >
      <div className="flex h-full w-full flex-col sm:w-80">
        <div className="flex h-16 items-center justify-between gap-3 border-b border-white/8 px-5">
          <p className="text-sm font-semibold text-white">購物車</p>
          <button type="button" className="btn-ghost" onClick={closeCart}>
            關閉
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="body-copy">尚未加入咖啡。</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 border-b border-white/8 pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="truncate text-sm">{item.name}</p>
                    <p className="shrink-0 text-sm tabular-nums text-[var(--moon)]">
                      {formatPrice(item.unitPrice * item.cups)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`減少 ${item.name} 杯數`}
                        onClick={() => setCups(item.id, item.cups - 1)}
                      >
                        −
                      </button>
                      <input
                        className="qty-field"
                        type="number"
                        min={1}
                        inputMode="numeric"
                        aria-label={`${item.name} 杯數`}
                        value={item.cups}
                        onChange={(event) =>
                          setCups(item.id, Number(event.target.value))
                        }
                      />
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`增加 ${item.name} 杯數`}
                        onClick={() => setCups(item.id, item.cups + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => remove(item.id)}
                    >
                      移除
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 ? (
          <div className="flex flex-col gap-3 border-t border-white/8 px-5 py-4">
            {checkoutError ? (
              <p className="text-xs leading-5 text-[#f0b4b4]">{checkoutError}</p>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white">
                {cups} 杯 · 總額 {totalLabel}
              </p>
              <button
                type="button"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--moon)] px-3 text-xs font-semibold text-[#11131a] transition-colors hover:bg-[#f0d48a] disabled:cursor-wait disabled:opacity-70"
                aria-label="Checkout"
                disabled={checkingOut}
                onClick={startCheckout}
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4 fill-none stroke-current stroke-[1.8]"
                >
                  <path d="M6 7h15l-1.4 8.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.6L5.2 4H3" />
                  <path d="M9 11.5 11 14l4-5" />
                  <circle cx="9" cy="20" r="1.3" fill="currentColor" stroke="none" />
                  <circle cx="18" cy="20" r="1.3" fill="currentColor" stroke="none" />
                </svg>
                {checkingOut ? "Redirecting…" : "Checkout"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
