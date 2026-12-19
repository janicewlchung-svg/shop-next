"use client";

import { useEffect } from "react";
import { formatPrice } from "../lib/price";
import { useCart } from "./CartProvider";

export default function CartPanel() {
  const { items, cups, totalLabel, isOpen, closeCart, setCups, remove } =
    useCart();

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
      className={`night-sky z-50 h-screen shrink-0 overflow-hidden border-[#f6d36a] transition-[width,border-width] duration-300 ${
        isOpen
          ? "fixed inset-0 w-full border-l-0 sm:sticky sm:top-0 sm:w-80 sm:border-l-[3px]"
          : "sticky top-0 w-0 border-l-0"
      }`}
    >
      <div className="flex h-full w-full flex-col sm:w-80">
        <div className="flex h-[4.5rem] items-center justify-between gap-3 border-b-[3px] border-[#f6d36a] px-5">
          <p className="text-sm font-semibold text-[#ffe08a]">購物車</p>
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
                  className="flex flex-col gap-2 border-b border-[#f6d36a]/40 pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="truncate text-sm">{item.name}</p>
                    <p className="shrink-0 text-sm tabular-nums text-[#ffe08a]">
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
          <p className="border-t-[3px] border-[#f6d36a] px-5 py-4 text-right text-sm font-semibold text-[#ffe08a]">
            {cups} 杯 · 總額 {totalLabel}
          </p>
        ) : null}
      </div>
    </aside>
  );
}
