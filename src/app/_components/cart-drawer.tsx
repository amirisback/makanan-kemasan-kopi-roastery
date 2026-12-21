"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import {
  calculateBillableKg,
  calculateTotalWeightGrams,
  formatRupiah,
  formatWeight,
} from "@/lib/roastery";
import {
  removeCartItem,
  updateCartQuantity,
  useCartStore,
} from "@/lib/roastery-store";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const items = useCartStore();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const totalWeight = calculateTotalWeightGrams(items);
  const billableKg = calculateBillableKg(totalWeight);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
    >
      <button
        type="button"
        aria-label="Tutup keranjang"
        onClick={onClose}
        className="drawer-backdrop fixed inset-0 cursor-pointer bg-black/50 backdrop-blur-[2px]"
      />

      <aside className="drawer-panel relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-card text-foreground shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Keranjang Belanja
            </h2>
            <p className="text-xs text-muted-foreground">
              Total berat kirim: {formatWeight(totalWeight)}
              {billableKg > 0 ? ` (${billableKg} kg tarif kurir)` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel keranjang"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary text-foreground transition-colors hover:bg-accent"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-primary">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="21" r="1" />
                  <circle cx="19" cy="21" r="1" />
                  <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                </svg>
              </div>
              <p className="mt-4 text-sm font-semibold text-foreground">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Pilih biji kopi sangrai segar atau camilan artisan favorit Anda
                untuk mulai checkout otomatis.
              </p>
              <Link
                href="/produk"
                onClick={onClose}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Jelajahi Katalog
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3 rounded-xl border border-border bg-surface-elevated p-3"
                >
                  <Link
                    href={`/produk/${item.slug}`}
                    onClick={onClose}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-card"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/produk/${item.slug}`}
                        onClick={onClose}
                        className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.key)}
                        aria-label={`Hapus ${item.name}`}
                        className="shrink-0 cursor-pointer text-xs text-muted-foreground hover:text-destructive"
                      >
                        Hapus
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.weightLabel}
                      {item.grindLabel ? ` / ${item.grindLabel}` : ""}
                    </p>
                    {item.isSubscription && item.intervalWeeks && (
                      <span className="mt-1 inline-flex rounded-full bg-fresh-soft px-2 py-0.5 text-[10px] font-semibold text-fresh-foreground">
                        Langganan tiap {item.intervalWeeks} minggu (-{item.discountPercent}%)
                      </span>
                    )}
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-lg border border-border bg-card">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.key, item.quantity - 1)
                          }
                          aria-label="Kurangi jumlah"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-sm font-bold text-foreground hover:bg-secondary"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.key, item.quantity + 1)
                          }
                          aria-label="Tambah jumlah"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-sm font-bold text-foreground hover:bg-secondary"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-primary">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatWeight(item.weightGrams * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-card px-5 py-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total berat kirim</span>
              <span className="font-semibold text-foreground">
                {formatWeight(totalWeight)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Subtotal produk</span>
              <span className="text-lg font-bold text-primary">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/keranjang"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-secondary px-4 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent"
              >
                Lihat Keranjang
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Checkout Cepat
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
