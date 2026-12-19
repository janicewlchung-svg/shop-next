import type { Metadata } from "next";
import ProductList from "./ProductList";

export const metadata: Metadata = {
  title: "Products",
};

export default function ProductsPage() {
  return (
    <main className="page-shell">
      <p className="text-xs font-medium tracking-[0.28em] text-[var(--moon)]">
        MENU
      </p>
      <h1 className="page-title mt-3">Products</h1>
      <ProductList />
    </main>
  );
}
