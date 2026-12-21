import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { ROASTERY_DATA } from "@/lib/roastery";
import { SubscriptionClient } from "./subscription-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.roastery.subscriptionTitle,
    description: dict.roastery.subscriptionBannerDesc,
    locale,
    pathname: "/langganan",
  });
}

export default async function SubscriptionPage() {
  const { dict } = await getCurrentDictionary();
  const eligibleProducts = ROASTERY_DATA.products.filter(
    (product) => product.supportsSubscription
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-border pb-6">
        <span className="inline-flex rounded-full bg-fresh-soft px-3 py-1 text-xs font-semibold text-fresh-foreground">
          Otomatis disangrai ulang sebelum kirim
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.roastery.subscriptionTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {dict.roastery.subscriptionBannerDesc}
        </p>
      </div>

      <SubscriptionClient products={eligibleProducts} />
    </div>
  );
}
