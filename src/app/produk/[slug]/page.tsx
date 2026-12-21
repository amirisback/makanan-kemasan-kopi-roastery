import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentLocale } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import {
  getAllProducts,
  getProductBySlug,
  ROASTERY_DATA,
} from "@/lib/roastery";
import { PixelTracker } from "@/app/_components/pixel-tracker";
import { CoffeeCard } from "@/app/_components/coffee-card";
import { ProductDetailClient } from "./product-detail-client";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return getAllProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const product = getProductBySlug(slug);

  if (!product) {
    return generatePageSeo({
      title: "Produk tidak ditemukan",
      description: "Produk yang Anda cari tidak tersedia.",
      locale,
      pathname: `/produk/${slug}`,
      noIndex: true,
    });
  }

  return generatePageSeo({
    title: product.name,
    description: product.description,
    locale,
    pathname: `/produk/${product.slug}`,
  });
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = ROASTERY_DATA.products
    .filter((entry) => entry.id !== product.id)
    .slice(0, 3);

  const defaultVariant =
    product.variants.find((variant) => variant.weightGrams === 250) ??
    product.variants[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PixelTracker
        event="ViewContent"
        payload={{
          content_ids: [product.id],
          content_name: product.name,
          content_category: product.category,
          content_type: "product",
          value: defaultVariant?.price ?? 0,
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/produk" className="hover:text-primary">
          Katalog
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      <section className="mt-14 border-t border-border pt-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Pasangan seduhan lainnya
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tambahkan camilan kemasan atau varian lain untuk hemat ongkir.
            </p>
          </div>
          <Link
            href="/produk"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Semua produk
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((entry) => (
            <CoffeeCard key={entry.id} product={entry} />
          ))}
        </div>
      </section>
    </div>
  );
}
