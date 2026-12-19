"use client";

import type { Product } from "../lib/products";
import { SITE_NAME } from "../lib/site";
import AddToCartButton from "./AddToCartButton";
import ShareButton from "./ShareButton";

export default function ProductDetailActions({ product }: { product: Product }) {
  return (
    <div className="mt-8 flex flex-col gap-4">
      <p className="price text-2xl">{product.price}</p>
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
