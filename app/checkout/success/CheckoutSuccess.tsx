"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "../../lib/price";
import { useCart } from "../../components/CartProvider";

type OrderProduct = {
  id?: string;
  product: string;
  unit_price: number;
  quantity: number;
};

type SessionPayload = {
  confirmed?: boolean;
  buyer?: string;
  products?: OrderProduct[];
  quantity?: number | null;
  currency?: string | null;
  totalAmount?: number | null;
  paymentStatus?: string | null;
  message?: string;
  error?: string;
};

const CLEARED_KEY = "moon-cafe-cleared-orders";

function alreadyCleared(sessionId: string) {
  try {
    const raw = sessionStorage.getItem(CLEARED_KEY);
    const ids = raw ? (JSON.parse(raw) as string[]) : [];
    return ids.includes(sessionId);
  } catch {
    return false;
  }
}

function markCleared(sessionId: string) {
  try {
    const raw = sessionStorage.getItem(CLEARED_KEY);
    const ids = raw ? (JSON.parse(raw) as string[]) : [];
    if (!ids.includes(sessionId)) {
      sessionStorage.setItem(CLEARED_KEY, JSON.stringify([...ids, sessionId]));
    }
  } catch {
    sessionStorage.setItem(CLEARED_KEY, JSON.stringify([sessionId]));
  }
}

export default function CheckoutSuccess() {
  const { removePurchased } = useCart();
  const [message, setMessage] = useState("Confirming your payment…");
  const [paid, setPaid] = useState(false);
  const [order, setOrder] = useState<SessionPayload | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [cartCleared, setCartCleared] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("session_id");

    if (!id) {
      setMessage("This checkout session could not be found.");
      return;
    }

    setSessionId(id);
    setCartCleared(alreadyCleared(id));

    let cancelled = false;
    let attempts = 0;

    async function confirmOrder() {
      attempts += 1;

      try {
        const response = await fetch(
          `/api/checkout/session?session_id=${encodeURIComponent(id ?? "")}`,
        );
        const payload = (await response.json()) as SessionPayload;

        if (cancelled) {
          return;
        }

        if (response.status === 401) {
          setMessage("Please log in as the buyer to view this order.");
          return;
        }

        if (!response.ok) {
          throw new Error(payload.error ?? "Could not confirm payment");
        }

        if (payload.confirmed && payload.products) {
          setPaid(true);
          setOrder(payload);
          const amount =
            typeof payload.totalAmount === "number"
              ? formatPrice(payload.totalAmount)
              : null;
          setMessage(
            amount
              ? `Thank you. Stripe confirmed ${amount}.`
              : "Thank you. Stripe confirmed your payment.",
          );
          return;
        }

        if (attempts < 12) {
          setMessage(
            payload.message ?? "Waiting for Stripe to confirm this payment.",
          );
          window.setTimeout(() => {
            void confirmOrder();
          }, 1500);
          return;
        }

        setMessage(
          payload.message ??
            "Payment is not confirmed yet. Please check again shortly.",
        );
      } catch (error: unknown) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Could not confirm this payment.",
          );
        }
      }
    }

    void confirmOrder();

    return () => {
      cancelled = true;
    };
  }, []);

  function confirmPurchasedItems() {
    if (!sessionId || !order?.products) {
      return;
    }

    if (!alreadyCleared(sessionId)) {
      removePurchased(order.products);
      markCleared(sessionId);
    }

    setCartCleared(true);
  }

  return (
    <div className="mt-8 flex max-w-xl flex-col gap-5">
      <p className="body-copy">{message}</p>
      {paid && order?.products ? (
        <div className="surface-card rounded-2xl p-5">
          <p className="text-sm text-[#d8d3c8]">Buyer: {order.buyer}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {order.products.map((item) => (
              <li
                key={`${item.product}-${item.quantity}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span>
                  {item.product} · {item.quantity} 杯
                </span>
                <span className="tabular-nums text-[var(--moon)]">
                  {formatPrice(item.unit_price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          {typeof order.totalAmount === "number" ? (
            <p className="mt-4 text-sm font-semibold text-white">
              Total {formatPrice(order.totalAmount)}
              {order.currency ? ` ${order.currency.toUpperCase()}` : ""}
            </p>
          ) : null}
          {cartCleared ? (
            <p className="mt-4 text-sm text-[#d8d3c8]">
              Purchased items were removed from your cart.
            </p>
          ) : (
            <button
              type="button"
              className="btn mt-5"
              onClick={confirmPurchasedItems}
            >
              Confirm order
            </button>
          )}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Link href="/products" className="btn">
          {paid ? "Order more" : "Back to products"}
        </Link>
        <Link href="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
