"use client";

import {
  formatRupiah,
  ROASTERY_DATA,
  type GrindId,
  type ProductVariant,
} from "@/lib/roastery";

interface WeightGrindSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string;
  onSelectVariant: (variantId: string) => void;
  supportsGrind: boolean;
  selectedGrindId: GrindId | null;
  onSelectGrind: (grindId: GrindId) => void;
}

export function WeightGrindSelector({
  variants,
  selectedVariantId,
  onSelectVariant,
  supportsGrind,
  selectedGrindId,
  onSelectGrind,
}: WeightGrindSelectorProps) {
  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">
            Pilih berat kemasan
          </span>
          <span className="text-xs text-muted-foreground">
            Harga & stok menyesuaikan real-time
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {variants.map((variant) => {
            const isSelected = variant.id === selectedVariantId;
            const outOfStock = variant.stock <= 0;
            return (
              <button
                key={variant.id}
                type="button"
                disabled={outOfStock}
                onClick={() => onSelectVariant(variant.id)}
                className={`flex cursor-pointer flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary/60"
                } ${outOfStock ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <span className="text-sm font-semibold">{variant.weightLabel}</span>
                <span className="mt-0.5 text-xs font-medium text-primary">
                  {formatRupiah(variant.price)}
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  {outOfStock ? "Habis" : `Stok ${variant.stock}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {supportsGrind && (
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Tingkat gilingan
            </span>
            <span className="text-xs text-muted-foreground">
              Digiling sesaat sebelum kirim
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ROASTERY_DATA.grindOptions.map((grind) => {
              const isSelected = grind.id === selectedGrindId;
              return (
                <button
                  key={grind.id}
                  type="button"
                  onClick={() => onSelectGrind(grind.id)}
                  className={`flex cursor-pointer flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary/60"
                  }`}
                >
                  <span className="text-sm font-semibold">{grind.label}</span>
                  <span className="mt-0.5 text-xs text-muted-foreground">
                    {grind.sublabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
