import type { Metadata } from "next";
import ProductList from "./ProductList";

export const metadata: Metadata = {
  title: "Products",
};

export default function ProductsPage() {
  return (
    <main className="page-shell items-center">
      <h1 className="page-title">Products</h1>
      <ProductList />
    </main>
  );
}
