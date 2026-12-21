"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  calculateSubscriptionPrice,
  formatIndonesianDate,
  formatRupiah,
  formatWeight,
  generateSubscriptionId,
  ROASTERY_DATA,
  type GrindId,
  type Product,
} from "@/lib/roastery";
import { trackPixelEvent } from "@/lib/pixel";
import {
  addCartItem,
  addSubscription,
  removeSubscription,
  toggleSubscriptionStatus,
  useSubscriptionStore,
} from "@/lib/roastery-store";
import { useRoasteryUI } from "@/app/_components/store-provider";

interface SubscriptionClientProps {
  products: Product[];
}

export function SubscriptionClient({ products }: SubscriptionClientProps) {
  const subscriptions = useSubscriptionStore();
  const { openCart, showToast } = useRoasteryUI();

  const [selectedFlavor, setSelectedFlavor] = useState<string>("semua");
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id ?? ""
  );
  const [selectedWeightGrams, setSelectedWeightGrams] = useState<number>(250);
  const [selectedGrindId, setSelectedGrindId] = useState<GrindId>("biji-utuh");
  const [intervalWeeks, setIntervalWeeks] = useState<2 | 4>(4);
  const [bagCount, setBagCount] = useState<number>(2);

  const flavorList = Array.from(
    new Set(products.map((product) => product.flavorProfile))
  );

  const matchingProducts =
    selectedFlavor === "semua"
      ? products
      : products.filter((product) => product.flavorProfile === selectedFlavor);

  const activeProduct =
    matchingProducts.find((product) => product.id === selectedProductId) ??
    matchingProducts[0] ??
    products[0];

  const activeVariant =
    activeProduct.variants.find(
      (variant) => variant.weightGrams === selectedWeightGrams
    ) ??
    activeProduct.variants[Math.min(1, activeProduct.variants.length - 1)];

  const activeGrind = ROASTERY_DATA.grindOptions.find(
    (entry) => entry.id === selectedGrindId
  );

  const priceSummary = calculateSubscriptionPrice(
    activeVariant.price,
    intervalWeeks,
    bagCount
  );

  const handleActivateSubscription = (): void => {
    const nextRoast = new Date("2026-12-22T00:00:00Z");
    nextRoast.setUTCDate(nextRoast.getUTCDate() + intervalWeeks * 7);
    const nextRoastIso = nextRoast.toISOString().slice(0, 10);

    addSubscription({
      id: generateSubscriptionId(),
      createdAt: new Date().toISOString(),
      flavorProfile: activeProduct.flavorProfile,
      productName: activeProduct.name,
      productSlug: activeProduct.slug,
      weightLabel: activeVariant.weightLabel,
      weightGrams: activeVariant.weightGrams,
      grindLabel: activeProduct.supportsGrind
        ? activeGrind?.label ?? "Biji Utuh"
        : "Siap Saji",
      intervalWeeks,
      bagCount,
      pricePerDelivery: priceSummary.totalPrice,
      discountPercent: priceSummary.discountPercent,
      nextRoastDate: nextRoastIso,
      status: "Aktif",
    });

    addCartItem({
      key: `${activeProduct.id}-${activeVariant.id}-${
        activeProduct.supportsGrind ? selectedGrindId : "none"
      }-sub${intervalWeeks}`,
      productId: activeProduct.id,
      slug: activeProduct.slug,
      name: activeProduct.name,
      image: activeProduct.images[0],
      variantId: activeVariant.id,
      weightLabel: activeVariant.weightLabel,
      weightGrams: activeVariant.weightGrams,
      grindId: activeProduct.supportsGrind ? selectedGrindId : null,
      grindLabel: activeProduct.supportsGrind
        ? activeGrind?.label ?? "Biji Utuh"
        : null,
      unitPrice: priceSummary.unitPrice,
      originalUnitPrice: activeVariant.originalPrice,
      quantity: bagCount,
      batchCode: activeProduct.batch.code,
      roastedAt: activeProduct.batch.roastedAt,
      isSubscription: true,
      intervalWeeks,
      discountPercent: priceSummary.discountPercent,
    });

    trackPixelEvent("AddToCart", {
      content_ids: [activeProduct.id],
      content_name: `Langganan ${activeProduct.name}`,
      content_category: "subscription",
      content_type: "product",
      value: priceSummary.totalPrice,
      num_items: bagCount,
    });

    showToast(
      `Langganan ${activeProduct.name} disimpan & masuk ke keranjang`
    );
    openCart();
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        {/* Steps */}
        <div className="space-y-6">
          {/* Step 1: Flavor profile */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-foreground">
              1. Pilih profil rasa favorit
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedFlavor("semua")}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedFlavor === "semua"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface-elevated text-foreground hover:border-primary/45"
                }`}
              >
                Semua profil
              </button>
              {flavorList.map((flavor) => (
                <button
                  key={flavor}
                  type="button"
                  onClick={() => setSelectedFlavor(flavor)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    selectedFlavor === flavor
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface-elevated text-foreground hover:border-primary/45"
                  }`}
                >
                  {flavor}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {matchingProducts.map((product) => {
                const isSelected = product.id === activeProduct.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setSelectedProductId(product.id)}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-surface-elevated hover:border-primary/45"
                    }`}
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {product.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {product.roastLevel} / {product.flavorProfile}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Weight & Grind */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-foreground">
              2. Berat, jumlah pack & gilingan
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {activeProduct.variants.map((variant) => {
                const isSelected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedWeightGrams(variant.weightGrams)}
                    className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-surface-elevated text-foreground hover:border-primary/45"
                    }`}
                  >
                    {variant.weightLabel} ({formatRupiah(variant.price)})
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-foreground">
                Jumlah per pengiriman:
              </span>
              <div className="inline-flex items-center rounded-xl border border-border bg-surface-elevated">
                <button
                  type="button"
                  onClick={() => setBagCount((prev) => Math.max(1, prev - 1))}
                  aria-label="Kurangi pack"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-base font-bold hover:bg-secondary"
                >
                  −
                </button>
                <span className="min-w-8 text-center text-sm font-bold">
                  {bagCount}
                </span>
                <button
                  type="button"
                  onClick={() => setBagCount((prev) => Math.min(10, prev + 1))}
                  aria-label="Tambah pack"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-base font-bold hover:bg-secondary"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-muted-foreground">
                Total {formatWeight(activeVariant.weightGrams * bagCount)}
              </span>
            </div>

            {activeProduct.supportsGrind && (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ROASTERY_DATA.grindOptions.map((grind) => (
                  <button
                    key={grind.id}
                    type="button"
                    onClick={() => setSelectedGrindId(grind.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      selectedGrindId === grind.id
                        ? "border-primary bg-primary/10"
                        : "border-border bg-surface-elevated hover:border-primary/45"
                    }`}
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {grind.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {grind.sublabel}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Step 3: Interval */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-foreground">
              3. Jadwal pengiriman otomatis
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ROASTERY_DATA.subscriptionPlans.map((plan) => {
                const isSelected = intervalWeeks === plan.intervalWeeks;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setIntervalWeeks(plan.intervalWeeks)}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? "border-fresh bg-fresh-soft"
                        : "border-border bg-surface-elevated hover:border-primary/45"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {plan.label}
                      </span>
                      <span className="rounded-full bg-fresh px-2.5 py-0.5 text-[11px] font-bold text-white">
                        -{plan.discountPercent}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {plan.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Summary */}
        <aside className="h-fit rounded-2xl border border-border bg-surface-kraft p-5 lg:sticky lg:top-24">
          <h2 className="text-base font-bold text-foreground">
            Ringkasan Langganan
          </h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Produk</dt>
              <dd className="text-right font-semibold text-foreground">
                {activeProduct.name}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Kemasan</dt>
              <dd className="font-medium text-foreground">
                {activeVariant.weightLabel} × {bagCount}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Gilingan</dt>
              <dd className="font-medium text-foreground">
                {activeProduct.supportsGrind
                  ? activeGrind?.label ?? "Biji Utuh"
                  : "Siap Saji"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Jadwal kirim</dt>
              <dd className="font-medium text-foreground">
                Tiap {intervalWeeks} minggu
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Berat pengiriman</dt>
              <dd className="font-medium text-foreground">
                {formatWeight(activeVariant.weightGrams * bagCount)}
              </dd>
            </div>
            <div className="flex justify-between gap-2 text-fresh">
              <dt>Diskon otomatis ({priceSummary.discountPercent}%)</dt>
              <dd className="font-semibold">
                -{formatRupiah(priceSummary.savings)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-border pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-foreground">
                Total per kirim
              </span>
              <span className="text-2xl font-bold text-primary">
                {formatRupiah(priceSummary.totalPrice)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Belum termasuk ongkir. Tersimpan otomatis di browser Anda.
            </p>
            <button
              type="button"
              onClick={handleActivateSubscription}
              className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Aktifkan & Tambah ke Keranjang
            </button>
            <Link
              href="/checkout"
              className="mt-2.5 inline-flex h-10 w-full items-center justify-center rounded-xl border border-border bg-card text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Lanjut ke Checkout
            </Link>
          </div>
        </aside>
      </div>

      {/* Saved Subscriptions */}
      <section className="border-t border-border pt-8">
        <h2 className="text-xl font-bold text-foreground">
          Langganan aktif tersimpan ({subscriptions.length})
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Data langganan disimpan persisten di perangkat ini agar mudah dijeda
          atau diaktifkan ulang kapan saja.
        </p>

        {subscriptions.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Belum ada paket langganan tersimpan. Pilih produk di atas untuk
            membuat jadwal kirim pertama Anda.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-muted-foreground">
                      {sub.id}
                    </span>
                    <h3 className="text-base font-bold text-foreground">
                      {sub.productName}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      sub.status === "Aktif"
                        ? "bg-fresh-soft text-fresh-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  {sub.weightLabel} × {sub.bagCount} / {sub.grindLabel} / Tiap{" "}
                  {sub.intervalWeeks} minggu
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Jadwal sangrai berikutnya: {formatIndonesianDate(sub.nextRoastDate)}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-sm font-bold text-primary">
                    {formatRupiah(sub.pricePerDelivery)} / kirim
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSubscriptionStatus(sub.id)}
                      className="cursor-pointer rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-accent"
                    >
                      {sub.status === "Aktif" ? "Jeda" : "Aktifkan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSubscription(sub.id)}
                      className="cursor-pointer rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-secondary"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
