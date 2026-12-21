"use client";

import { useState } from "react";
import {
  calculateBillableKg,
  calculateShippingCost,
  formatRupiah,
  formatWeight,
  ROASTERY_DATA,
  type ShippingMethodId,
} from "@/lib/roastery";

interface ShippingCalculatorProps {
  weightGrams: number;
  subtotal: number;
  selectedMethodId?: ShippingMethodId;
  onSelectMethod?: (methodId: ShippingMethodId) => void;
  selectedCityId?: string;
  onSelectCity?: (cityId: string) => void;
  compact?: boolean;
}

export function ShippingCalculator({
  weightGrams,
  subtotal,
  selectedMethodId = "reguler",
  onSelectMethod,
  selectedCityId,
  onSelectCity,
  compact = false,
}: ShippingCalculatorProps) {
  const [internalCity, setInternalCity] = useState<string>("yogyakarta");
  const cityId = selectedCityId ?? internalCity;

  const handleCityChange = (nextCityId: string): void => {
    setInternalCity(nextCityId);
    onSelectCity?.(nextCityId);
  };

  const billableKg = calculateBillableKg(weightGrams);

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Estimasi Ongkir Otomatis
          </h3>
          <p className="text-xs text-muted-foreground">
            Berat total {formatWeight(weightGrams)} (dihitung {billableKg} kg)
          </p>
        </div>
        <select
          aria-label="Pilih kota tujuan"
          value={cityId}
          onChange={(event) => handleCityChange(event.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground"
        >
          {ROASTERY_DATA.cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      <div className={`mt-3 space-y-2 ${compact ? "" : "sm:grid sm:grid-cols-1 sm:gap-2 sm:space-y-0"}`}>
        {ROASTERY_DATA.shippingMethods.map((method) => {
          const cost = calculateShippingCost(
            method.id,
            weightGrams,
            subtotal,
            cityId
          );
          const isSelected = method.id === selectedMethodId;
          const isFree = cost === 0 && weightGrams > 0;

          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod?.(method.id)}
              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                onSelectMethod && isSelected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-surface-elevated hover:border-primary/45"
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {method.label}
                </p>
                <p className="text-xs text-muted-foreground">
                  {method.eta}
                </p>
                {!compact && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {method.description}
                  </p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <span
                  className={`text-sm font-bold ${
                    isFree ? "text-fresh" : "text-foreground"
                  }`}
                >
                  {isFree ? "Gratis" : formatRupiah(cost)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
