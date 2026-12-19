"use client";

import type { Product } from "../lib/products";
import { useCart } from "./CartProvider";

export default function AddToCartButton({ product }: { product: Product }) {
  const { add } = useCart();

  return (
    <button type="button" className="btn" onClick={() => add(product)}>
      加入購物車
    </button>
  );
}
