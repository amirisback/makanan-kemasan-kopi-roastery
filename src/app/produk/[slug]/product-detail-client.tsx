"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  calculateItemUnitPrice,
  formatRupiah,
  formatWeight,
  getCategoryLabel,
  ROASTERY_DATA,
  type GrindId,
  type Product,
  type ShippingMethodId,
} from "@/lib/roastery";
import { trackPixelEvent } from "@/lib/pixel";
import { addCartItem } from "@/lib/roastery-store";
import { useRoasteryUI } from "@/app/_components/store-provider";
import { RoastBatchBadge } from "@/app/_components/roast-batch-badge";
import { TastingNotesChip } from "@/app/_components/tasting-notes-chip";
import { WeightGrindSelector } from "@/app/_components/weight-grind-selector";
import { ShippingCalculator } from "@/app/_components/shipping-calculator";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { openCart, showToast } = useRoasteryUI();

  const defaultVariant =
    product.variants.find((variant) => variant.weightGrams === 250) ??
    product.variants[0];

  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedVariantId, setSelectedVariantId] = useState(defaultVariant.id);
  const [selectedGrindId, setSelectedGrindId] = useState<GrindId | null>(
    product.supportsGrind ? "biji-utuh" : null
  );
  const [purchaseMode, setPurchaseMode] = useState<"once" | "sub">("once");
  const [intervalWeeks, setIntervalWeeks] = useState<2 | 4>(4);
  const [quantity, setQuantity] = useState(1);
  const [shippingMethodId, setShippingMethodId] =
    useState<ShippingMethodId>("reguler");

  const activeVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    defaultVariant;

  const isSubscription = product.supportsSubscription && purchaseMode === "sub";
  const pricing = calculateItemUnitPrice(
    activeVariant,
    isSubscription,
    isSubscription ? intervalWeeks : null
  );
  const lineTotal = pricing.unitPrice * quantity;
  const totalWeight = activeVariant.weightGrams * quantity;
  const activeGrind = selectedGrindId
    ? ROASTERY_DATA.grindOptions.find((entry) => entry.id === selectedGrindId)
    : null;

  const buildCartItem = () => ({
    key: `${product.id}-${activeVariant.id}-${selectedGrindId ?? "none"}-${
      isSubscription ? `sub${intervalWeeks}` : "once"
    }`,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0],
    variantId: activeVariant.id,
    weightLabel: activeVariant.weightLabel,
    weightGrams: activeVariant.weightGrams,
    grindId: product.supportsGrind ? selectedGrindId : null,
    grindLabel: activeGrind ? activeGrind.label : null,
    unitPrice: pricing.unitPrice,
    originalUnitPrice: activeVariant.originalPrice,
    quantity,
    batchCode: product.batch.code,
    roastedAt: product.batch.roastedAt,
    isSubscription,
    intervalWeeks: isSubscription ? intervalWeeks : null,
    discountPercent: pricing.discountPercent,
  });

  const handleAddToCart = (redirectCheckout: boolean): void => {
    const cartItem = buildCartItem();
    addCartItem(cartItem);
    trackPixelEvent("AddToCart", {
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      content_type: "product",
      value: lineTotal,
      num_items: quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: pricing.unitPrice,
          quantity,
          variant: activeVariant.weightLabel,
        },
      ],
    });
    if (redirectCheckout) {
      router.push("/checkout");
      return;
    }
    showToast(`${product.name} (${activeVariant.weightLabel}) ditambahkan`);
    openCart();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
      {/* Gallery */}
      <div className="space-y-3">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-surface-elevated">
          <Image
            src={activeImage}
            alt={product.name}
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 46vw"
            className="object-cover"
          />
          {product.discountPercent > 0 && (
            <span className="absolute top-4 left-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
              Hemat {product.discountPercent}%
            </span>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="flex gap-3">
            {product.images.map((imageUrl, idx) => (
              <button
                key={imageUrl}
                type="button"
                onClick={() => setActiveImage(imageUrl)}
                aria-label={`Lihat foto ${idx + 1}`}
                className={`relative h-20 w-20 cursor-pointer overflow-hidden rounded-xl border transition-colors ${
                  activeImage === imageUrl
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={imageUrl}
                  alt={`${product.name} preview ${idx + 1}`}
                  fill
                  unoptimized
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Brew & Origin specs */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">
            Asal Origin & Saran Penyajian
          </h2>
          <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Asal / Produsen</dt>
              <dd className="font-medium text-foreground">{product.origin}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Ketinggian / Tipe</dt>
              <dd className="font-medium text-foreground">{product.altitude}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Proses</dt>
              <dd className="font-medium text-foreground">{product.process}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Profil Sangrai</dt>
              <dd className="font-medium text-foreground">
                {product.roastLevel} ({product.batch.roastProfile})
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-xl bg-surface-elevated p-3 text-xs leading-relaxed text-foreground">
            <strong>Panduan seduh / saji:</strong> {product.brewGuide}
          </p>
        </div>
      </div>

      {/* Configurator */}
      <div className="space-y-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{getCategoryLabel(product.category)}</span>
            <span aria-hidden="true">/</span>
            <span>{product.flavorProfile}</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-foreground">
              {product.rating.toFixed(1)} ({product.reviewCount} ulasan)
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {product.name}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <div className="mt-4">
            <TastingNotesChip notes={product.tastingNotes} size="md" />
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">
              {formatRupiah(pricing.unitPrice)}
            </span>
            {activeVariant.originalPrice > pricing.unitPrice && (
              <span className="text-base text-muted-foreground line-through">
                {formatRupiah(activeVariant.originalPrice)}
              </span>
            )}
            {isSubscription && (
              <span className="rounded-full bg-fresh-soft px-2.5 py-0.5 text-xs font-semibold text-fresh-foreground">
                Diskon langganan -{pricing.discountPercent}%
              </span>
            )}
          </div>
        </div>

        <RoastBatchBadge batch={product.batch} />

        <WeightGrindSelector
          variants={product.variants}
          selectedVariantId={selectedVariantId}
          onSelectVariant={setSelectedVariantId}
          supportsGrind={product.supportsGrind}
          selectedGrindId={selectedGrindId}
          onSelectGrind={setSelectedGrindId}
        />

        {product.supportsSubscription && (
          <div className="space-y-2.5 rounded-2xl border border-border bg-surface-elevated p-4">
            <p className="text-sm font-semibold text-foreground">
              Frekuensi pembelian
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPurchaseMode("once")}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                  purchaseMode === "once"
                    ? "border-primary bg-card"
                    : "border-border bg-transparent hover:bg-card/60"
                }`}
              >
                <p className="text-sm font-semibold text-foreground">
                  Sekali Beli
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatRupiah(activeVariant.price)} per pack
                </p>
              </button>
              <button
                type="button"
                onClick={() => setPurchaseMode("sub")}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                  purchaseMode === "sub"
                    ? "border-fresh bg-fresh-soft"
                    : "border-border bg-transparent hover:bg-card/60"
                }`}
              >
                <p className="text-sm font-semibold text-foreground">
                  Langganan Hemat
                </p>
                <p className="text-xs text-fresh-foreground">
                  Diskon 10–12% otomatis tiap kirim
                </p>
              </button>
            </div>

            {purchaseMode === "sub" && (
              <div className="flex flex-wrap gap-2 pt-1">
                {ROASTERY_DATA.subscriptionPlans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setIntervalWeeks(plan.intervalWeeks)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      intervalWeeks === plan.intervalWeeks
                        ? "border-fresh bg-fresh text-white"
                        : "border-border bg-card text-foreground"
                    }`}
                  >
                    {plan.label} (-{plan.discountPercent}%)
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quantity & CTA */}
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-foreground">Jumlah</span>
              <div className="inline-flex items-center rounded-xl border border-border bg-surface-elevated">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Kurangi jumlah"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-base font-bold hover:bg-secondary"
                >
                  −
                </button>
                <span className="min-w-9 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.min(activeVariant.stock || 20, prev + 1))
                  }
                  aria-label="Tambah jumlah"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-base font-bold hover:bg-secondary"
                >
                  +
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                Total berat: {formatWeight(totalWeight)}
              </p>
              <p className="text-lg font-bold text-primary">
                {formatRupiah(lineTotal)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={activeVariant.stock <= 0}
              onClick={() => handleAddToCart(false)}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              disabled={activeVariant.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl border border-primary bg-transparent px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Beli & Checkout Sekarang
            </button>
          </div>
        </div>

        <ShippingCalculator
          weightGrams={totalWeight}
          subtotal={lineTotal}
          selectedMethodId={shippingMethodId}
          onSelectMethod={setShippingMethodId}
          compact
        />
      </div>
    </div>
  );
}
