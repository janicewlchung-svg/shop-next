import type { Metadata } from "next";
import CheckoutSuccess from "./CheckoutSuccess";

export const metadata: Metadata = {
  title: "Payment complete",
};

export default function CheckoutSuccessPage() {
  return (
    <main className="page-shell">
      <p className="text-xs font-medium tracking-[0.28em] text-[var(--moon)]">
        CHECKOUT
      </p>
      <h1 className="page-title mt-3">Payment complete</h1>
      <CheckoutSuccess />
    </main>
  );
}
