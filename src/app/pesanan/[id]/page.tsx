import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { OrderDetailClient } from "./order-detail-client";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: `Pesanan ${id.toUpperCase()}`,
    description:
      "Ringkasan invoice, instruksi pembayaran, info batch sangrai yang dikirim, dan status pengiriman.",
    locale,
    pathname: `/pesanan/${id}`,
    noIndex: true,
  });
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;
  const { dict } = await getCurrentDictionary();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-border pb-6">
        <span className="font-mono text-xs font-semibold text-primary">
          Invoice #{id.toUpperCase()}
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.roastery.orderTitle}
        </h1>
      </div>

      <OrderDetailClient orderId={id} />
    </div>
  );
}
