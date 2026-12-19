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
    <article className="cartoon-card flex h-full flex-col rounded-[28px] p-5">
      {hasDetail ? (
        <Link href={`/products/${product.id}`} className="block">
          <ProductImage product={product} priority={priority} />
        </Link>
      ) : (
        <ProductImage product={product} priority={priority} />
      )}
      <h2 className="font-heading mt-5 text-2xl tracking-wide text-[#ffe08a]">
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
          <Link href={`/products/${product.id}`} className="btn">
            View
          </Link>
        ) : null}
      </div>
      <div className="mt-3">
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
