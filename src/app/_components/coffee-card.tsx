"use client";

import Image from "next/image";
import Link from "next/link";
import {
  formatRupiah,
  getCategoryLabel,
  getLowestPrice,
  type Product,
} from "@/lib/roastery";
import { trackPixelEvent } from "@/lib/pixel";
import { addCartItem } from "@/lib/roastery-store";
import { useRoasteryUI } from "./store-provider";
import { RoastBatchBadge } from "./roast-batch-badge";
import { TastingNotesChip } from "./tasting-notes-chip";

interface CoffeeCardProps {
  product: Product;
}

export function CoffeeCard({ product }: CoffeeCardProps) {
  const { openCart, showToast } = useRoasteryUI();
  const baseVariant =
    product.variants.find((variant) => variant.weightGrams === 250) ??
    product.variants.find((variant) => variant.weightGrams === 200) ??
    getLowestPrice(product);

  const hasDiscount = baseVariant.originalPrice > baseVariant.price;
  const roastBadgeTone =
    product.roastLevel === "Light"
      ? "bg-warning-soft text-warning"
      : product.roastLevel === "Medium"
        ? "bg-secondary text-secondary-foreground"
        : "bg-foreground text-background";

  const handleQuickAdd = (): void => {
    const defaultGrind = product.supportsGrind ? "biji-utuh" : null;
    const defaultGrindLabel = product.supportsGrind ? "Biji Utuh" : null;

    addCartItem({
      key: `${product.id}-${baseVariant.id}-${defaultGrind ?? "none"}-once`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      variantId: baseVariant.id,
      weightLabel: baseVariant.weightLabel,
      weightGrams: baseVariant.weightGrams,
      grindId: defaultGrind,
      grindLabel: defaultGrindLabel,
      unitPrice: baseVariant.price,
      originalUnitPrice: baseVariant.originalPrice,
      quantity: 1,
      batchCode: product.batch.code,
      roastedAt: product.batch.roastedAt,
      isSubscription: false,
      intervalWeeks: null,
      discountPercent: 0,
    });

    trackPixelEvent("AddToCart", {
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      content_type: "product",
      value: baseVariant.price,
      num_items: 1,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: baseVariant.price,
          quantity: 1,
          variant: baseVariant.weightLabel,
        },
      ],
    });

    showToast(`${product.name} (${baseVariant.weightLabel}) ditambahkan ke keranjang`);
    openCart();
  };

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/45">
      <Link
        href={`/produk/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-surface-elevated"
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.discountPercent > 0 && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground">
              -{product.discountPercent}%
            </span>
          )}
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${roastBadgeTone}`}>
            {product.roastLevel}
          </span>
        </div>
        <div className="absolute right-3 bottom-3">
          <RoastBatchBadge batch={product.batch} compact showStock={false} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{getCategoryLabel(product.category)}</span>
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-warning"
              aria-hidden="true"
            >
              <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
            </svg>
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/produk/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-base font-semibold tracking-tight text-foreground hover:text-primary"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-muted-foreground">{product.origin}</p>

        <div className="mt-3">
          <TastingNotesChip notes={product.tastingNotes} limit={3} />
        </div>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-bold text-primary">
              {formatRupiah(baseVariant.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                {formatRupiah(baseVariant.originalPrice)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Kemasan {baseVariant.weightLabel}
            {product.supportsGrind ? " (Biji Utuh)" : ""}
          </p>

          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M12 5v14" />
              </svg>
              <span>Keranjang</span>
            </button>
            <Link
              href={`/produk/${product.slug}`}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-secondary px-3 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent"
            >
              Varian
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
