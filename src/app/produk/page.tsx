import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import {
  getAllProducts,
  getAvailableWeights,
  getFlavorProfiles,
  ROASTERY_DATA,
} from "@/lib/roastery";
import { CatalogClient } from "./catalog-client";

interface CatalogPageProps {
  searchParams: Promise<{
    category?: string;
    roast?: string;
    flavor?: string;
    weight?: string;
    q?: string;
    sort?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.roastery.catalogTitle,
    description: dict.roastery.catalogSubtitle,
    locale,
    pathname: "/produk",
  });
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const { dict } = await getCurrentDictionary();
  const params = await searchParams;
  const products = getAllProducts();
  const flavorProfiles = getFlavorProfiles();
  const weights = getAvailableWeights();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.roastery.catalogTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {dict.roastery.catalogSubtitle}
        </p>
      </div>

      <CatalogClient
        products={products}
        categories={ROASTERY_DATA.categories}
        flavorProfiles={flavorProfiles}
        weights={weights}
        initialFilters={{
          category: params.category ?? "semua",
          roast: params.roast ?? "semua",
          flavor: params.flavor ?? "semua",
          weight: params.weight ?? "semua",
          search: params.q ?? "",
          sort:
            params.sort === "harga-terendah" ||
            params.sort === "harga-tertinggi" ||
            params.sort === "terbaru" ||
            params.sort === "rating"
              ? params.sort
              : "populer",
        }}
      />
    </div>
  );
}
