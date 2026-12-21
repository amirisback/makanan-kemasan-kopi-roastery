"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  calculateCartTotals,
  formatRupiah,
  formatWeight,
  ROASTERY_DATA,
  type ShippingMethodId,
} from "@/lib/roastery";
import {
  removeCartItem,
  saveVoucher,
  updateCartQuantity,
  useCartStore,
  useVoucherStore,
} from "@/lib/roastery-store";
import { ShippingCalculator } from "@/app/_components/shipping-calculator";

export function CartClient() {
  const items = useCartStore();
  const savedVoucher = useVoucherStore();
  const [voucherInput, setVoucherInput] = useState(savedVoucher);
  const [shippingMethodId, setShippingMethodId] =
    useState<ShippingMethodId>("reguler");
  const [cityId, setCityId] = useState("yogyakarta");

  const totals = calculateCartTotals(
    items,
    shippingMethodId,
    savedVoucher || null,
    cityId
  );

  const handleApplyVoucher = (event: React.FormEvent): void => {
    event.preventDefault();
    saveVoucher(voucherInput);
  };

  const handleQuickVoucher = (code: string): void => {
    setVoucherInput(code);
    saveVoucher(code);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-12 text-center">
        <h2 className="text-lg font-bold text-foreground">
          Keranjang Anda masih kosong
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Tambahkan biji kopi single origin, house blend, drip bag, cold brew,
          atau camilan artisan untuk melihat kalkulasi berat & ongkir otomatis.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/produk"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Mulai Belanja
          </Link>
          <Link
            href="/langganan"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-secondary px-6 text-sm font-semibold text-secondary-foreground hover:bg-accent"
          >
            Pilih Langganan Hemat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
      <div className="space-y-4">
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/produk/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-elevated"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/produk/${item.slug}`}
                      className="text-base font-semibold text-foreground hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Berat {item.weightLabel}
                      {item.grindLabel ? ` / Giling ${item.grindLabel}` : ""}
                      {" / "}Batch {item.batchCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCartItem(item.key)}
                    className="shrink-0 cursor-pointer text-xs font-semibold text-muted-foreground hover:text-destructive"
                  >
                    Hapus
                  </button>
                </div>

                {item.isSubscription && item.intervalWeeks && (
                  <span className="mt-2 inline-flex rounded-full bg-fresh-soft px-2.5 py-0.5 text-[11px] font-semibold text-fresh-foreground">
                    Langganan tiap {item.intervalWeeks} minggu (-{item.discountPercent}%)
                  </span>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl border border-border bg-surface-elevated">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.key, item.quantity - 1)
                      }
                      aria-label="Kurangi jumlah"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-base font-bold hover:bg-secondary"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.key, item.quantity + 1)
                      }
                      aria-label="Tambah jumlah"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-base font-bold hover:bg-secondary"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-bold text-primary">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Berat subtotal: {formatWeight(item.weightGrams * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <ShippingCalculator
          weightGrams={totals.totalWeightGrams}
          subtotal={totals.subtotal}
          selectedMethodId={shippingMethodId}
          onSelectMethod={setShippingMethodId}
          selectedCityId={cityId}
          onSelectCity={setCityId}
        />
      </div>

      {/* Summary & Voucher */}
      <aside className="h-fit space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-bold text-foreground">Kode Voucher</h2>
          <form onSubmit={handleApplyVoucher} className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={voucherInput}
              onChange={(event) => setVoucherInput(event.target.value)}
              placeholder="Contoh: SANGRAI15"
              aria-label="Kode voucher"
              className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 font-mono text-xs uppercase text-foreground"
            />
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Pakai
            </button>
          </form>

          {totals.voucherError && (
            <p className="mt-2 text-xs text-destructive">{totals.voucherError}</p>
          )}
          {totals.appliedVoucher && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-fresh-soft px-3 py-2 text-xs text-fresh-foreground">
              <span className="font-semibold">
                {totals.appliedVoucher.code} aktif
              </span>
              <button
                type="button"
                onClick={() => {
                  setVoucherInput("");
                  saveVoucher("");
                }}
                className="cursor-pointer font-semibold underline"
              >
                Lepas
              </button>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {ROASTERY_DATA.vouchers.map((voucher) => (
              <button
                key={voucher.code}
                type="button"
                onClick={() => handleQuickVoucher(voucher.code)}
                className="cursor-pointer rounded-lg border border-border bg-surface-elevated px-2.5 py-1 font-mono text-[11px] font-semibold text-foreground hover:border-primary/50 hover:text-primary"
              >
                {voucher.code}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface-kraft p-5">
          <h2 className="text-base font-bold text-foreground">
            Ringkasan Belanja
          </h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Subtotal ({totals.itemCount} item)
              </dt>
              <dd className="font-semibold text-foreground">
                {formatRupiah(totals.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total berat kirim</dt>
              <dd className="font-semibold text-foreground">
                {formatWeight(totals.totalWeightGrams)} ({totals.billableKg} kg)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Ongkir estimasi</dt>
              <dd className="font-semibold text-foreground">
                {totals.shippingCost === 0
                  ? "Gratis"
                  : formatRupiah(totals.shippingCost)}
              </dd>
            </div>
            {totals.productDiscount > 0 && (
              <div className="flex justify-between text-fresh">
                <dt>Diskon voucher</dt>
                <dd className="font-semibold">
                  -{formatRupiah(totals.productDiscount)}
                </dd>
              </div>
            )}
            {totals.shippingDiscount > 0 && (
              <div className="flex justify-between text-fresh">
                <dt>Subsidi ongkir</dt>
                <dd className="font-semibold">
                  -{formatRupiah(totals.shippingDiscount)}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-4 border-t border-border pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-foreground">
                Total bayar
              </span>
              <span className="text-2xl font-bold text-primary">
                {formatRupiah(totals.grandTotal)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Lanjut ke Checkout
            </Link>
            <Link
              href="/produk"
              className="mt-2.5 inline-flex h-10 w-full items-center justify-center rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-secondary"
            >
              Tambah Produk Lain
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
