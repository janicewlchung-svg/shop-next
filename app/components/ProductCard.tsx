import Link from "next/link";
import type { Product } from "../lib/products";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "./ProductImage";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const hasDetail = Boolean(product.image);

  return (
    <article className="surface-card flex h-full flex-col overflow-hidden rounded-3xl p-3">
      {hasDetail ? (
        <Link href={`/products/${product.id}`} className="block">
          <ProductImage product={product} priority={priority} />
        </Link>
      ) : (
        <ProductImage product={product} priority={priority} />
      )}
      <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-white">
          {product.name}
        </h2>
        {product.description ? (
          <p className="body-copy mt-2 flex-1">{product.description}</p>
        ) : (
          <p className="body-copy mt-2 flex-1">New drink</p>
        )}
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="price">{product.price}</p>
          {hasDetail ? (
            <Link href={`/products/${product.id}`} className="btn-secondary">
              View
            </Link>
          ) : null}
        </div>
        <div className="mt-3">
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
