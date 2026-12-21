import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CheckoutClient } from "./checkout-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.roastery.checkoutTitle,
    description:
      "Lengkapi alamat pengiriman, pilih kurir Instan / Same Day / Reguler, dan selesaikan pembayaran QRIS, Virtual Account, atau E-Wallet.",
    locale,
    pathname: "/checkout",
    noIndex: true,
  });
}

export default async function CheckoutPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.roastery.checkoutTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Simulasi checkout otomatis 24 jam tanpa menunggu balasan chat admin.
        </p>
      </div>

      <CheckoutClient />
    </div>
  );
}
