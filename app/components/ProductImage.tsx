import Image from "next/image";
import type { Product } from "../lib/products";

export default function ProductImage({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  if (!product.image) {
    return (
      <div className="aspect-square w-full rounded-[22px] bg-[#2a2450]" />
    );
  }

  return (
    <Image
      src={product.image}
      alt={product.imageAlt ?? product.name}
      width={800}
      height={800}
      priority={priority}
      className="aspect-square w-full rounded-[22px] object-cover"
    />
  );
}
