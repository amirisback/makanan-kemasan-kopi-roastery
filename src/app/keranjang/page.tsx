import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CartClient } from "./cart-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.roastery.cartTitle,
    description:
      "Kelola jumlah produk, varian berat & gilingan, cek total berat pengiriman, dan gunakan kode voucher Sangrai Nusantara Roastery.",
    locale,
    pathname: "/keranjang",
  });
}

export default async function CartPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.roastery.cartTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Berat total dihitung otomatis dari varian berat × kuantitas untuk
          simulasi ongkir yang akurat.
        </p>
      </div>

      <CartClient />
    </div>
  );
}
