"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "../../lib/price";
import { useCart } from "../../components/CartProvider";

type SessionPayload = {
  status?: string | null;
  paymentStatus?: string | null;
  amountTotal?: number | null;
  currency?: string | null;
  error?: string;
};

export default function CheckoutSuccess() {
  const { clear } = useCart();
  const [message, setMessage] = useState("Confirming your payment…");
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get(
      "session_id",
    );

    if (!sessionId) {
      setMessage("This checkout session could not be found.");
      return;
    }

    fetch(`/api/checkout/session?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (response) => {
        const payload = (await response.json()) as SessionPayload;

        if (!response.ok) {
          throw new Error(payload.error ?? "Could not confirm payment");
        }

        if (payload.paymentStatus === "paid") {
          clear();
          setPaid(true);
          const amount =
            typeof payload.amountTotal === "number"
              ? formatPrice(payload.amountTotal / 100)
              : null;
          setMessage(
            amount
              ? `Thank you. Stripe confirmed ${amount}.`
              : "Thank you. Stripe confirmed your payment.",
          );
          return;
        }

        setMessage("Payment is not complete yet. Please check again shortly.");
      })
      .catch((error: unknown) => {
        setMessage(
          error instanceof Error
            ? error.message
            : "Could not confirm this payment.",
        );
      });
  }, [clear]);

  return (
    <div className="mt-8 flex max-w-xl flex-col gap-5">
      <p className="body-copy">{message}</p>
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
