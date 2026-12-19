import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetailActions from "../../components/ProductDetailActions";
import ProductImage from "../../components/ProductImage";
import { getProduct, products } from "../../lib/products";
import { SITE_NAME } from "../../lib/site";

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) {
    return { title: SITE_NAME };
  }

  const shareImage = product.image
    ? {
        url: product.image,
        width: 800,
        height: 800,
        alt: product.imageAlt ?? product.name,
      }
    : undefined;

  return {
    title: product.name,
    description: product.introduction,
    openGraph: {
      title: `${product.name} | ${SITE_NAME}`,
      description: product.introduction,
      siteName: SITE_NAME,
      images: shareImage ? [shareImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | ${SITE_NAME}`,
      description: product.introduction,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="page-shell">
      <Suspense fallback={<p className="body-copy">Loading…</p>}>
        <ProductDetail params={params} />
      </Suspense>
    </main>
  );
}

async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <article className="grid w-full gap-8 md:grid-cols-2 md:items-start">
      <div className="surface-card overflow-hidden rounded-3xl p-3">
        <ProductImage product={product} priority />
      </div>
      <div>
        <p className="text-xs font-medium tracking-[0.28em] text-[var(--moon)]">
          DRINK
        </p>
        <h1 className="font-heading mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {product.name}
        </h1>
        <p className="body-copy mt-5">{product.description}</p>
        <p className="body-copy mt-3">{product.introduction}</p>
        <ProductDetailActions product={product} />
      </div>
    </article>
  );
}
