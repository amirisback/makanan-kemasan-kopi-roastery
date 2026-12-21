"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  createSampleOrder,
  formatIndonesianDate,
  formatRupiah,
  formatWeight,
} from "@/lib/roastery";
import { markOrderPaid, useOrderStore } from "@/lib/roastery-store";
import { useRoasteryUI } from "@/app/_components/store-provider";

const emptySubscribe = (): (() => void) => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface OrderDetailClientProps {
  orderId: string;
}

export function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const isClient = useIsClient();
  const orders = useOrderStore();
  const { showToast } = useRoasteryUI();
  const [simulatedPaid, setSimulatedPaid] = useState(false);

  const normalizedId = orderId.toUpperCase();
  const storedOrder = isClient
    ? orders.find((entry) => entry.id.toUpperCase() === normalizedId) ?? null
    : null;

  const order = storedOrder ?? createSampleOrder(normalizedId);

  if (!order) {
    return (
      <div className="rounded-3xl border border-border bg-card p-10 text-center">
        <h2 className="text-lg font-bold text-foreground">
          Nomor pesanan tidak ditemukan
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Pastikan kode invoice diawali <span className="font-mono">SNR-</span>{" "}
          atau buat pesanan baru melalui checkout.
        </p>
        <Link
          href="/produk"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          Kembali Belanja
        </Link>
      </div>
    );
  }

  const effectiveStatus = simulatedPaid ? "Diproses Sangrai" : order.status;
  const isPaid = effectiveStatus !== "Menunggu Pembayaran";

  const handleConfirmPayment = (): void => {
    if (storedOrder) {
      markOrderPaid(order.id);
    } else {
      setSimulatedPaid(true);
    }
    showToast("Simulasi pembayaran terverifikasi otomatis");
  };

  const handleCopy = (text: string): void => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      showToast("Nomor disalin");
    }
  };

  const steps = [
    { label: "Pesanan Dibuat", done: true },
    { label: "Pembayaran Terverifikasi", done: isPaid },
    { label: "Siap Dikemas dari Batch Aktif", done: isPaid },
    { label: "Dikirim Kurir", done: effectiveStatus === "Dalam Pengiriman" },
  ];

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Status pesanan</p>
            <p className="mt-0.5 text-lg font-bold text-foreground">
              {effectiveStatus}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isPaid
                ? "bg-fresh-soft text-fresh-foreground"
                : "bg-warning-soft text-warning"
            }`}
          >
            {isPaid ? "Lunas (Simulasi)" : "Menunggu Pembayaran"}
          </span>
        </div>

        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.label}
              className={`rounded-xl border p-3 text-xs ${
                step.done
                  ? "border-fresh/30 bg-fresh-soft text-fresh-foreground"
                  : "border-border bg-surface-elevated text-muted-foreground"
              }`}
            >
              <span className="font-mono font-bold">0{index + 1}</span>
              <p className="mt-1 font-semibold">{step.label}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Payment Instruction */}
      {!isPaid && (
        <section className="rounded-2xl border border-primary/30 bg-surface-kraft p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-foreground">
                Instruksi Pembayaran — {order.paymentLabel}
              </h2>
              <p className="text-sm text-muted-foreground">
                Total yang harus dibayar:{" "}
                <strong className="text-primary">
                  {formatRupiah(order.grandTotal)}
                </strong>
              </p>

              {order.virtualAccountNumber && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5">
                  <span className="font-mono text-base font-bold text-foreground">
                    {order.virtualAccountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(order.virtualAccountNumber ?? "")}
                    className="cursor-pointer rounded-lg border border-border bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground"
                  >
                    Salin VA
                  </button>
                </div>
              )}

              {order.paymentMethodId === "ewallet" && (
                <p className="text-xs text-muted-foreground">
                  Konfirmasi pembayaran melalui notifikasi aplikasi{" "}
                  <strong>{order.paymentBank ?? "E-Wallet"}</strong> di nomor{" "}
                  {order.customer.phone}.
                </p>
              )}

              <button
                type="button"
                onClick={handleConfirmPayment}
                className="mt-2 inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-fresh px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Simulasi: Tandai Sudah Dibayar
              </button>
            </div>

            {order.paymentMethodId === "qris" && (
              <div className="flex flex-col items-center rounded-2xl border border-border bg-white p-3 text-center">
                <svg
                  width="124"
                  height="124"
                  viewBox="0 0 120 120"
                  role="img"
                  aria-label="Simulasi kode QRIS pembayaran"
                >
                  <rect width="120" height="120" fill="#ffffff" />
                  <rect x="8" y="8" width="32" height="32" fill="#1e1510" />
                  <rect x="13" y="13" width="22" height="22" fill="#ffffff" />
                  <rect x="18" y="18" width="12" height="12" fill="#7c2d12" />
                  <rect x="80" y="8" width="32" height="32" fill="#1e1510" />
                  <rect x="85" y="13" width="22" height="22" fill="#ffffff" />
                  <rect x="90" y="18" width="12" height="12" fill="#7c2d12" />
                  <rect x="8" y="80" width="32" height="32" fill="#1e1510" />
                  <rect x="13" y="85" width="22" height="22" fill="#ffffff" />
                  <rect x="18" y="90" width="12" height="12" fill="#7c2d12" />
                  <rect x="48" y="12" width="8" height="8" fill="#1e1510" />
                  <rect x="62" y="12" width="8" height="8" fill="#1e1510" />
                  <rect x="48" y="28" width="22" height="8" fill="#1e1510" />
                  <rect x="14" y="48" width="16" height="8" fill="#1e1510" />
                  <rect x="38" y="48" width="18" height="18" fill="#1e1510" />
                  <rect x="64" y="48" width="8" height="22" fill="#1e1510" />
                  <rect x="82" y="48" width="24" height="8" fill="#1e1510" />
                  <rect x="48" y="76" width="12" height="12" fill="#1e1510" />
                  <rect x="68" y="82" width="14" height="14" fill="#1e1510" />
                  <rect x="92" y="68" width="18" height="18" fill="#1e1510" />
                  <rect x="88" y="96" width="22" height="12" fill="#1e1510" />
                  <rect x="52" y="96" width="24" height="12" fill="#1e1510" />
                </svg>
                <span className="mt-1.5 font-mono text-[10px] font-bold text-[#1e1510]">
                  QRIS SIMULASI
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Shipping & Batch Info */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-bold text-foreground">Alamat Pengiriman</h2>
          <p className="mt-2 text-sm font-semibold text-foreground">
            {order.customer.name}
          </p>
          <p className="text-xs text-muted-foreground">{order.customer.phone}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {order.customer.address}, {order.customer.cityName}{" "}
            {order.customer.postalCode}
          </p>
          {order.customer.notes && (
            <p className="mt-2 rounded-lg bg-surface-elevated px-3 py-2 text-xs text-foreground">
              Catatan: {order.customer.notes}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-bold text-foreground">
            Detail Kurir & Pembayaran
          </h2>
          <dl className="mt-2 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Layanan kirim</dt>
              <dd className="font-semibold text-foreground">
                {order.shippingLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Estimasi tiba</dt>
              <dd className="font-medium text-foreground">{order.shippingEta}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Berat paket</dt>
              <dd className="font-medium text-foreground">
                {formatWeight(order.totalWeightGrams)} ({order.billableKg} kg)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Metode bayar</dt>
              <dd className="font-semibold text-foreground">
                {order.paymentLabel}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Items & Roast Batch */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-bold text-foreground">
          Produk & Batch Sangrai yang Dikirim
        </h2>
        <ul className="mt-4 space-y-3">
          {order.items.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated p-3"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {item.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.weightLabel} × {item.quantity}
                  {item.grindLabel ? ` / ${item.grindLabel}` : ""}
                </p>
                <p className="mt-1 font-mono text-[11px] font-medium text-fresh">
                  Batch {item.batchCode} — disangrai{" "}
                  {formatIndonesianDate(item.roastedAt)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-foreground">
                {formatRupiah(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-semibold text-foreground">
              {formatRupiah(order.subtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Ongkos kirim</dt>
            <dd className="font-semibold text-foreground">
              {order.shippingCost === 0
                ? "Gratis"
                : formatRupiah(order.shippingCost)}
            </dd>
          </div>
          {order.productDiscount > 0 && (
            <div className="flex justify-between text-fresh">
              <dt>Diskon voucher ({order.voucherCode})</dt>
              <dd className="font-semibold">
                -{formatRupiah(order.productDiscount)}
              </dd>
            </div>
          )}
          {order.shippingDiscount > 0 && (
            <div className="flex justify-between text-fresh">
              <dt>Subsidi ongkir</dt>
              <dd className="font-semibold">
                -{formatRupiah(order.shippingDiscount)}
              </dd>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
            <dt className="text-foreground">Total Pembayaran</dt>
            <dd className="text-primary">{formatRupiah(order.grandTotal)}</dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/produk"
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Belanja Lagi
        </Link>
        <Link
          href="/langganan"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-secondary"
        >
          Atur Langganan Bulanan
        </Link>
      </div>
    </div>
  );
}
