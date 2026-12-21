"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  calculateCartTotals,
  formatRupiah,
  formatWeight,
  generateOrderId,
  generateVirtualAccount,
  ROASTERY_DATA,
  type OrderRecord,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/lib/roastery";
import { trackPixelEvent } from "@/lib/pixel";
import {
  clearCart,
  saveOrder,
  saveVoucher,
  useCartStore,
  useVoucherStore,
} from "@/lib/roastery-store";
import { ShippingCalculator } from "@/app/_components/shipping-calculator";

const VA_BANKS = ["BCA", "Mandiri", "BNI", "BRI"];
const EWALLETS = ["GoPay", "ShopeePay", "OVO", "DANA"];

export function CheckoutClient() {
  const router = useRouter();
  const items = useCartStore();
  const savedVoucher = useVoucherStore();
  const trackedRef = useRef(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cityId, setCityId] = useState("yogyakarta");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [shippingMethodId, setShippingMethodId] =
    useState<ShippingMethodId>("instan");
  const [paymentMethodId, setPaymentMethodId] =
    useState<PaymentMethodId>("qris");
  const [paymentBank, setPaymentBank] = useState<string>("BCA");
  const [ewalletProvider, setEwalletProvider] = useState<string>("GoPay");
  const [voucherInput, setVoucherInput] = useState(savedVoucher);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totals = calculateCartTotals(
    items,
    shippingMethodId,
    savedVoucher || null,
    cityId
  );

  useEffect(() => {
    if (items.length > 0 && !trackedRef.current) {
      trackedRef.current = true;
      trackPixelEvent("InitiateCheckout", {
        content_ids: items.map((item) => item.productId),
        value: totals.grandTotal,
        num_items: totals.itemCount,
        items: items.map((item) => ({
          item_id: item.productId,
          item_name: item.name,
          price: item.unitPrice,
          quantity: item.quantity,
          variant: item.weightLabel,
        })),
      });
    }
  }, [items, totals.grandTotal, totals.itemCount]);

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-12 text-center">
        <h2 className="text-lg font-bold text-foreground">
          Belum ada produk untuk di-checkout
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Silakan pilih kopi sangrai atau makanan kemasan terlebih dahulu.
        </p>
        <Link
          href="/produk"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Ke Katalog Produk
        </Link>
      </div>
    );
  }

  const handleSubmit = (event: React.FormEvent): void => {
    event.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setFormError("Mohon lengkapi nama penerima, nomor WhatsApp, dan alamat.");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    const orderId = generateOrderId();
    const city =
      ROASTERY_DATA.cities.find((entry) => entry.id === cityId) ??
      ROASTERY_DATA.cities[0];
    const shipping =
      ROASTERY_DATA.shippingMethods.find(
        (entry) => entry.id === shippingMethodId
      ) ?? ROASTERY_DATA.shippingMethods[0];
    const payment =
      ROASTERY_DATA.paymentMethods.find(
        (entry) => entry.id === paymentMethodId
      ) ?? ROASTERY_DATA.paymentMethods[0];

    const providerLabel =
      paymentMethodId === "va"
        ? `Virtual Account ${paymentBank}`
        : paymentMethodId === "ewallet"
          ? `E-Wallet ${ewalletProvider}`
          : payment.label;

    const order: OrderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: "Menunggu Pembayaran",
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || "pelanggan@sangrainusantara.id",
        cityId: city.id,
        cityName: city.name,
        address: address.trim(),
        postalCode: postalCode.trim() || "55153",
        notes: notes.trim(),
      },
      items: [...items],
      shippingMethodId: shipping.id,
      shippingLabel: shipping.label,
      shippingEta: shipping.eta,
      paymentMethodId: payment.id,
      paymentLabel: providerLabel,
      paymentBank:
        paymentMethodId === "va"
          ? paymentBank
          : paymentMethodId === "ewallet"
            ? ewalletProvider
            : "QRIS",
      virtualAccountNumber:
        paymentMethodId === "va"
          ? generateVirtualAccount(paymentBank, orderId)
          : undefined,
      voucherCode: totals.appliedVoucher ? totals.appliedVoucher.code : null,
      totalWeightGrams: totals.totalWeightGrams,
      billableKg: totals.billableKg,
      subtotal: totals.subtotal,
      shippingCost: totals.shippingCost,
      productDiscount: totals.productDiscount,
      shippingDiscount: totals.shippingDiscount,
      grandTotal: totals.grandTotal,
      paidAt: null,
    };

    saveOrder(order);

    trackPixelEvent("Purchase", {
      order_id: order.id,
      value: order.grandTotal,
      num_items: totals.itemCount,
      content_ids: items.map((item) => item.productId),
      items: items.map((item) => ({
        item_id: item.productId,
        item_name: item.name,
        price: item.unitPrice,
        quantity: item.quantity,
        variant: item.weightLabel,
      })),
    });

    clearCart();
    router.push(`/pesanan/${order.id}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]"
    >
      <div className="space-y-6">
        {/* Address Form */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-foreground">
            1. Data Penerima & Alamat Pengiriman
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              Nama lengkap penerima *
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Bima Santoso"
                className="h-11 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              Nomor WhatsApp aktif *
              <input
                type="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="0812-3456-7890"
                className="h-11 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              Email (untuk salinan invoice)
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@email.com"
                className="h-11 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              Kode pos
              <input
                type="text"
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                placeholder="55153"
                className="h-11 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
              />
            </label>
          </div>

          <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
            Alamat lengkap (jalan, nomor, patokan) *
            <textarea
              required
              rows={3}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Jl. Prawirotaman No. 42, RT 02 RW 01..."
              className="rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </label>

          <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
            Catatan untuk kurir / roaster (opsional)
            <input
              type="text"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Misal: Giling agak kasar untuk cold brew"
              className="h-11 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
            />
          </label>
        </section>

        {/* Shipping */}
        <section>
          <h2 className="mb-2.5 text-base font-bold text-foreground">
            2. Pilih Metode Pengiriman
          </h2>
          <ShippingCalculator
            weightGrams={totals.totalWeightGrams}
            subtotal={totals.subtotal}
            selectedMethodId={shippingMethodId}
            onSelectMethod={setShippingMethodId}
            selectedCityId={cityId}
            onSelectCity={setCityId}
          />
        </section>

        {/* Payment Method */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-foreground">
            3. Pilih Metode Pembayaran (Simulasi Otomatis)
          </h2>
          <div className="mt-3 space-y-2.5">
            {ROASTERY_DATA.paymentMethods.map((method) => {
              const isSelected = method.id === paymentMethodId;
              return (
                <div
                  key={method.id}
                  className={`rounded-xl border transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/8"
                      : "border-border bg-surface-elevated"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethodId(method.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {method.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {method.provider}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-fresh">
                      Bebas biaya admin
                    </span>
                  </button>

                  {isSelected && method.id === "va" && (
                    <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
                      {VA_BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setPaymentBank(bank)}
                          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                            paymentBank === bank
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground"
                          }`}
                        >
                          VA {bank}
                        </button>
                      ))}
                    </div>
                  )}

                  {isSelected && method.id === "ewallet" && (
                    <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
                      {EWALLETS.map((provider) => (
                        <button
                          key={provider}
                          type="button"
                          onClick={() => setEwalletProvider(provider)}
                          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                            ewalletProvider === provider
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground"
                          }`}
                        >
                          {provider}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Order Summary */}
      <aside className="h-fit space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-foreground">
            Pesanan Anda ({totals.itemCount} item)
          </h2>

          <ul className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.key} className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-elevated">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.weightLabel} × {item.quantity}
                    {item.grindLabel ? ` / ${item.grindLabel}` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-foreground">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex gap-2 border-t border-border pt-4">
            <input
              type="text"
              value={voucherInput}
              onChange={(event) => setVoucherInput(event.target.value)}
              placeholder="Kode voucher"
              aria-label="Kode voucher checkout"
              className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 font-mono text-xs uppercase text-foreground"
            />
            <button
              type="button"
              onClick={() => saveVoucher(voucherInput)}
              className="h-9 cursor-pointer rounded-lg border border-border bg-secondary px-3 text-xs font-semibold text-secondary-foreground hover:bg-accent"
            >
              Terapkan
            </button>
          </div>
          {totals.voucherError && (
            <p className="mt-1.5 text-xs text-destructive">
              {totals.voucherError}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface-kraft p-5">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal produk</dt>
              <dd className="font-semibold text-foreground">
                {formatRupiah(totals.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Berat total ({totals.billableKg} kg)
              </dt>
              <dd className="font-semibold text-foreground">
                {formatWeight(totals.totalWeightGrams)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Ongkir</dt>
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
                Total tagihan
              </span>
              <span className="text-2xl font-bold text-primary">
                {formatRupiah(totals.grandTotal)}
              </span>
            </div>

            {formError && (
              <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {isSubmitting ? "Membuat Invoice..." : "Buat Pesanan & Bayar"}
            </button>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Mode demo storefront: tidak ada penagihan kartu nyata.
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}
