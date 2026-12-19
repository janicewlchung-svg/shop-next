import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Checkout cancelled",
};

export default function CheckoutCancelPage() {
  return (
    <main className="page-shell">
      <p className="text-xs font-medium tracking-[0.28em] text-[var(--moon)]">
        CHECKOUT
      </p>
      <h1 className="page-title mt-3">Checkout cancelled</h1>
      <p className="body-copy mt-8 max-w-xl">
        Your cart is still saved. You can return to the menu and try Stripe
        Checkout again.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/products" className="btn">
          Back to products
        </Link>
        <Link href="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </main>
  );
}
