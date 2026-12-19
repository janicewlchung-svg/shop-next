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
    <main className="page-shell items-center justify-center">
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
    <article className="cartoon-card w-full max-w-xl rounded-[28px] p-5 sm:p-6">
      <ProductImage product={product} priority />
      <h1 className="font-heading mt-5 text-3xl tracking-wide text-[#ffe08a] sm:text-4xl">
        {product.name}
      </h1>
      <p className="body-copy mt-3">{product.description}</p>
      <p className="body-copy mt-3">{product.introduction}</p>
      <ProductDetailActions product={product} />
    </article>
  );
}
