"use client";

import type { Product } from "../lib/products";
import { SITE_NAME } from "../lib/site";
import AddToCartButton from "./AddToCartButton";
import ShareButton from "./ShareButton";

export default function ProductDetailActions({ product }: { product: Product }) {
  return (
    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <p className="price">{product.price}</p>
      <div className="flex flex-wrap gap-3">
        <AddToCartButton product={product} />
        <ShareButton
          title={`${product.name} | ${SITE_NAME}`}
          text={product.introduction ?? product.description ?? product.name}
          image={product.image ?? ""}
        />
      </div>
    </div>
  );
}
