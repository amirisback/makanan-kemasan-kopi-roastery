import { describe, expect, it } from "vitest";
import {
  calculateBillableKg,
  calculateCartTotals,
  calculateItemUnitPrice,
  calculateShippingCost,
  calculateSubscriptionPrice,
  calculateTotalWeightGrams,
  calculateVoucherDiscount,
  filterAndSortProducts,
  formatRupiah,
  formatWeight,
  getAllProducts,
  getFreshnessInfo,
  getProductBySlug,
  type CartItem,
} from "../roastery";

function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    key: "item-1",
    productId: "prod-gayo-natural",
    slug: "aceh-gayo-natural-takengon",
    name: "Aceh Gayo Natural Takengon",
    image: "/images/pouch-single-origin.webp",
    variantId: "gayo-250",
    weightLabel: "250g",
    weightGrams: 250,
    grindId: "biji-utuh",
    grindLabel: "Biji Utuh",
    unitPrice: 118000,
    originalUnitPrice: 135000,
    quantity: 1,
    batchCode: "SN-2612-GY1",
    roastedAt: "2026-12-19",
    isSubscription: false,
    intervalWeeks: null,
    discountPercent: 0,
    ...overrides,
  };
}

describe("Roastery Domain Helpers", () => {
  it("formats Rupiah and weight accurately", () => {
    expect(formatRupiah(118000)).toBe("Rp118.000");
    expect(formatRupiah(-500)).toBe("Rp0");
    expect(formatWeight(250)).toBe("250 g");
    expect(formatWeight(1000)).toBe("1 kg");
    expect(formatWeight(1500)).toBe("1.5 kg");
  });

  it("calculates dynamic cart weight and billable kg", () => {
    const items = [
      makeCartItem({ weightGrams: 250, quantity: 3 }),
      makeCartItem({ key: "item-2", weightGrams: 500, quantity: 1 }),
    ];
    const totalGrams = calculateTotalWeightGrams(items);
    expect(totalGrams).toBe(1250);
    expect(calculateBillableKg(totalGrams)).toBe(2);
    expect(calculateBillableKg(0)).toBe(0);
    expect(calculateBillableKg(100)).toBe(1);
  });

  it("calculates shipping cost by method, weight, zone, and free threshold", () => {
    expect(calculateShippingCost("instan", 0, 0, "yogyakarta")).toBe(0);
    expect(calculateShippingCost("instan", 1000, 100000, "yogyakarta")).toBe(22000);
    expect(calculateShippingCost("instan", 2200, 100000, "yogyakarta")).toBe(38000);
    // Same day free above Rp350.000
    expect(calculateShippingCost("same-day", 1000, 400000, "yogyakarta")).toBe(0);
    // Reguler subsidy Rp20.000 above Rp250.000
    expect(calculateShippingCost("reguler", 1000, 260000, "yogyakarta")).toBe(0);
    // Jabodetabek zone multiplier 1.25 on base 12000 + 10000 extra = 22000 * 1.25 = 27500
    expect(calculateShippingCost("reguler", 1500, 100000, "jakarta")).toBe(27500);
  });

  it("calculates variant and subscription discounts properly", () => {
    const product = getProductBySlug("aceh-gayo-natural-takengon");
    expect(product).toBeDefined();
    const variant = product!.variants.find((v) => v.weightGrams === 250)!;

    const once = calculateItemUnitPrice(variant, false, null);
    expect(once.unitPrice).toBe(variant.price);
    expect(once.discountPercent).toBe(0);

    const biweekly = calculateItemUnitPrice(variant, true, 2);
    expect(biweekly.discountPercent).toBe(12);
    expect(biweekly.unitPrice).toBe(Math.round(variant.price * 0.88));

    const monthlySub = calculateSubscriptionPrice(100000, 4, 2);
    expect(monthlySub.discountPercent).toBe(10);
    expect(monthlySub.unitPrice).toBe(90000);
    expect(monthlySub.totalPrice).toBe(180000);
    expect(monthlySub.savings).toBe(20000);
  });

  it("validates and applies voucher discounts", () => {
    const percentOk = calculateVoucherDiscount("sangrai15", 200000, 16000);
    expect(percentOk.voucherError).toBeNull();
    expect(percentOk.productDiscount).toBe(30000);

    const percentCapped = calculateVoucherDiscount("SANGRAI15", 500000, 16000);
    expect(percentCapped.productDiscount).toBe(50000);

    const fixedOk = calculateVoucherDiscount("NGOPIHEMAT", 210000, 16000);
    expect(fixedOk.productDiscount).toBe(25000);

    const shippingOk = calculateVoucherDiscount("GRATISONGKIR", 150000, 16000);
    expect(shippingOk.shippingDiscount).toBe(16000);

    const minFail = calculateVoucherDiscount("NGOPIHEMAT", 100000, 16000);
    expect(minFail.voucherError).toContain("Minimal belanja");
    expect(minFail.productDiscount).toBe(0);

    const unknown = calculateVoucherDiscount("TIDAKADA", 300000, 16000);
    expect(unknown.voucherError).toContain("tidak ditemukan");
  });

  it("computes full cart totals consistently", () => {
    const items = [
      makeCartItem({ weightGrams: 250, unitPrice: 100000, quantity: 2 }),
      makeCartItem({ key: "item-2", weightGrams: 500, unitPrice: 100000, quantity: 1 }),
    ];
    const totals = calculateCartTotals(items, "instan", "SANGRAI15", "yogyakarta");
    expect(totals.itemCount).toBe(3);
    expect(totals.totalWeightGrams).toBe(1000);
    expect(totals.billableKg).toBe(1);
    expect(totals.subtotal).toBe(300000);
    expect(totals.shippingCost).toBe(22000);
    expect(totals.productDiscount).toBe(45000);
    expect(totals.grandTotal).toBe(277000);
  });

  it("determines roast freshness state accurately", () => {
    const ref = new Date("2026-12-21T07:00:00Z");
    expect(getFreshnessInfo("2026-12-20", ref).tone).toBe("fresh");
    expect(getFreshnessInfo("2026-12-14", ref).tone).toBe("peak");
    expect(getFreshnessInfo("2026-12-01", ref).tone).toBe("restock");
  });

  it("filters and sorts products cleanly", () => {
    const all = getAllProducts();
    const darkOnly = filterAndSortProducts(all, { roast: "Dark" });
    expect(darkOnly.length).toBeGreaterThan(0);
    expect(darkOnly.every((p) => p.roastLevel === "Dark")).toBe(true);

    const bySearch = filterAndSortProducts(all, { search: "kintamani" });
    expect(bySearch.length).toBeGreaterThanOrEqual(1);
    expect(
      bySearch.some((p) => p.slug === "bali-kintamani-honey-citrus")
    ).toBe(true);

    const byWeight = filterAndSortProducts(all, { weight: "1000" });
    expect(byWeight.length).toBeGreaterThan(0);
    expect(
      byWeight.every((p) => p.variants.some((v) => v.weightGrams === 1000))
    ).toBe(true);

    const byLowest = filterAndSortProducts(all, { sort: "harga-terendah" });
    expect(byLowest.length).toBe(all.length);
  });
});
