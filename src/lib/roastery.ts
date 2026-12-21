import rawData from "@/data/roastery.json";

export type CategoryId =
  | "single-origin"
  | "house-blend"
  | "drip-bag"
  | "cold-brew"
  | "makanan-kemasan";

export type RoastLevel = "Light" | "Medium" | "Dark";
export type GrindId = "biji-utuh" | "halus" | "sedang" | "kasar";
export type ShippingMethodId = "instan" | "same-day" | "reguler";
export type PaymentMethodId = "qris" | "va" | "ewallet";
export type ProductKind = "coffee" | "beverage" | "snack";
export type SortOption =
  | "populer"
  | "harga-terendah"
  | "harga-tertinggi"
  | "terbaru"
  | "rating";

export interface RoastBatch {
  code: string;
  roastedAt: string;
  stockTotal: number;
  stockRemaining: number;
  roastProfile: string;
}

export interface ProductVariant {
  id: string;
  weightLabel: string;
  weightGrams: number;
  price: number;
  originalPrice: number;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  kind: ProductKind;
  origin: string;
  altitude: string;
  process: string;
  roastLevel: RoastLevel;
  tastingNotes: string[];
  flavorProfile: string;
  description: string;
  brewGuide: string;
  images: string[];
  isPopular: boolean;
  isBestSeller: boolean;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  batch: RoastBatch;
  supportsGrind: boolean;
  supportsSubscription: boolean;
  variants: ProductVariant[];
}

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  description: string;
  image: string;
}

export interface GrindOption {
  id: GrindId;
  label: string;
  sublabel: string;
}

export interface ShippingMethod {
  id: ShippingMethodId;
  label: string;
  courier: string;
  eta: string;
  baseRate: number;
  perKgRate: number;
  maxKg: number;
  freeThresholdSubtotal: number | null;
  description: string;
}

export interface CityZone {
  id: string;
  name: string;
  zoneMultiplier: number;
}

export interface Voucher {
  code: string;
  title: string;
  description: string;
  type: "percent" | "fixed" | "shipping";
  value: number;
  maxDiscount: number;
  minSubtotal: number;
}

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  provider: string;
  fee: number;
  description: string;
}

export interface SubscriptionPlan {
  id: string;
  label: string;
  intervalWeeks: 2 | 4;
  discountPercent: number;
  badge: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  city: string;
  product: string;
  rating: number;
  comment: string;
}

export interface BrandInfo {
  name: string;
  shortName: string;
  tagline: string;
  status: string;
  operatingHours: string;
  roastSchedule: string;
  sameDayCutoff: string;
  address: string;
  whatsapp: string;
  email: string;
  instagram: string;
  latestBatch: {
    code: string;
    roastedAt: string;
    roasterName: string;
    totalKg: number;
    note: string;
  };
}

export interface RoasteryDataset {
  brand: BrandInfo;
  categories: CategoryInfo[];
  grindOptions: GrindOption[];
  shippingMethods: ShippingMethod[];
  cities: CityZone[];
  vouchers: Voucher[];
  paymentMethods: PaymentMethod[];
  subscriptionPlans: SubscriptionPlan[];
  products: Product[];
  reviews: ReviewItem[];
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantId: string;
  weightLabel: string;
  weightGrams: number;
  grindId: GrindId | null;
  grindLabel: string | null;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
  batchCode: string;
  roastedAt: string;
  isSubscription: boolean;
  intervalWeeks: 2 | 4 | null;
  discountPercent: number;
}

export interface SubscriptionRecord {
  id: string;
  createdAt: string;
  flavorProfile: string;
  productName: string;
  productSlug: string;
  weightLabel: string;
  weightGrams: number;
  grindLabel: string;
  intervalWeeks: 2 | 4;
  bagCount: number;
  pricePerDelivery: number;
  discountPercent: number;
  nextRoastDate: string;
  status: "Aktif" | "Dijeda";
}

export interface OrderCustomer {
  name: string;
  phone: string;
  email: string;
  cityId: string;
  cityName: string;
  address: string;
  postalCode: string;
  notes: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: "Menunggu Pembayaran" | "Diproses Sangrai" | "Dalam Pengiriman";
  customer: OrderCustomer;
  items: CartItem[];
  shippingMethodId: ShippingMethodId;
  shippingLabel: string;
  shippingEta: string;
  paymentMethodId: PaymentMethodId;
  paymentLabel: string;
  paymentBank?: string;
  virtualAccountNumber?: string;
  voucherCode: string | null;
  totalWeightGrams: number;
  billableKg: number;
  subtotal: number;
  shippingCost: number;
  productDiscount: number;
  shippingDiscount: number;
  grandTotal: number;
  paidAt: string | null;
}

export interface ProductFilterState {
  category?: string;
  roast?: string;
  flavor?: string;
  weight?: string;
  readyOnly?: boolean;
  search?: string;
  sort?: SortOption;
}

export interface FreshnessInfo {
  daysSinceRoast: number;
  label: string;
  tone: "fresh" | "peak" | "restock";
}

export interface CartTotals {
  itemCount: number;
  totalWeightGrams: number;
  billableKg: number;
  subtotal: number;
  shippingCost: number;
  productDiscount: number;
  shippingDiscount: number;
  grandTotal: number;
  voucherError: string | null;
  appliedVoucher: Voucher | null;
}

export const ROASTERY_DATA: RoasteryDataset = rawData as RoasteryDataset;

export function getAllProducts(): Product[] {
  return ROASTERY_DATA.products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return ROASTERY_DATA.products.find((product) => product.slug === slug);
}

export function getCategoryLabel(categoryId: CategoryId): string {
  const found = ROASTERY_DATA.categories.find((cat) => cat.id === categoryId);
  return found ? found.label : categoryId;
}

export function getFlavorProfiles(): string[] {
  return Array.from(
    new Set(ROASTERY_DATA.products.map((product) => product.flavorProfile))
  );
}

export function getAvailableWeights(): number[] {
  const set = new Set<number>();
  for (const product of ROASTERY_DATA.products) {
    for (const variant of product.variants) {
      set.add(variant.weightGrams);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `Rp${safe.toLocaleString("id-ID")}`;
}

export function formatWeight(grams: number): string {
  const safe = Math.max(0, Math.round(grams));
  if (safe >= 1000) {
    const kg = safe / 1000;
    return Number.isInteger(kg) ? `${kg} kg` : `${kg.toFixed(2).replace(/0$/, "")} kg`;
  }
  return `${safe} g`;
}

export function getSubscriptionDiscountPercent(
  intervalWeeks: 2 | 4
): number {
  const plan = ROASTERY_DATA.subscriptionPlans.find(
    (entry) => entry.intervalWeeks === intervalWeeks
  );
  return plan ? plan.discountPercent : 10;
}

export function calculateSubscriptionPrice(
  basePrice: number,
  intervalWeeks: 2 | 4,
  bagCount: number
): { unitPrice: number; totalPrice: number; savings: number; discountPercent: number } {
  const safeBags = Math.max(1, Math.floor(bagCount));
  const discountPercent = getSubscriptionDiscountPercent(intervalWeeks);
  const discountedUnit = Math.round((basePrice * (100 - discountPercent)) / 100);
  const rawTotal = basePrice * safeBags;
  const totalPrice = discountedUnit * safeBags;
  return {
    unitPrice: discountedUnit,
    totalPrice,
    savings: rawTotal - totalPrice,
    discountPercent,
  };
}

export function calculateItemUnitPrice(
  variant: ProductVariant,
  isSubscription: boolean,
  intervalWeeks: 2 | 4 | null
): { unitPrice: number; discountPercent: number } {
  if (!isSubscription || !intervalWeeks) {
    return { unitPrice: variant.price, discountPercent: 0 };
  }
  const discountPercent = getSubscriptionDiscountPercent(intervalWeeks);
  const unitPrice = Math.round(
    (variant.price * (100 - discountPercent)) / 100
  );
  return { unitPrice, discountPercent };
}

export function calculateTotalWeightGrams(
  items: Pick<CartItem, "weightGrams" | "quantity">[]
): number {
  return items.reduce(
    (total, item) =>
      total + Math.max(0, item.weightGrams) * Math.max(0, item.quantity),
    0
  );
}

export function calculateBillableKg(totalWeightGrams: number): number {
  if (totalWeightGrams <= 0) {
    return 0;
  }
  return Math.max(1, Math.ceil(totalWeightGrams / 1000));
}

export function calculateShippingCost(
  methodId: ShippingMethodId,
  totalWeightGrams: number,
  subtotal: number,
  cityId = "yogyakarta"
): number {
  if (totalWeightGrams <= 0) {
    return 0;
  }
  const method = ROASTERY_DATA.shippingMethods.find(
    (entry) => entry.id === methodId
  );
  if (!method) {
    return 0;
  }
  const city = ROASTERY_DATA.cities.find((entry) => entry.id === cityId);
  const multiplier = city ? city.zoneMultiplier : 1;
  const billableKg = calculateBillableKg(totalWeightGrams);
  const extraKg = Math.max(0, billableKg - 1);
  const rawCost = (method.baseRate + extraKg * method.perKgRate) * multiplier;
  const roundedCost = Math.round(rawCost / 500) * 500;

  if (
    method.freeThresholdSubtotal !== null &&
    subtotal >= method.freeThresholdSubtotal
  ) {
    if (method.id === "reguler") {
      return Math.max(0, roundedCost - 20000);
    }
    return 0;
  }

  return roundedCost;
}

export function findVoucherByCode(code: string): Voucher | null {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return null;
  }
  return (
    ROASTERY_DATA.vouchers.find(
      (voucher) => voucher.code.toUpperCase() === normalized
    ) ?? null
  );
}

export function calculateVoucherDiscount(
  voucherCode: string | null,
  subtotal: number,
  shippingCost: number
): {
  productDiscount: number;
  shippingDiscount: number;
  appliedVoucher: Voucher | null;
  voucherError: string | null;
} {
  if (!voucherCode || !voucherCode.trim()) {
    return {
      productDiscount: 0,
      shippingDiscount: 0,
      appliedVoucher: null,
      voucherError: null,
    };
  }

  const voucher = findVoucherByCode(voucherCode);
  if (!voucher) {
    return {
      productDiscount: 0,
      shippingDiscount: 0,
      appliedVoucher: null,
      voucherError: `Kode voucher "${voucherCode.trim().toUpperCase()}" tidak ditemukan.`,
    };
  }

  if (subtotal < voucher.minSubtotal) {
    return {
      productDiscount: 0,
      shippingDiscount: 0,
      appliedVoucher: null,
      voucherError: `Minimal belanja ${formatRupiah(voucher.minSubtotal)} untuk memakai ${voucher.code}.`,
    };
  }

  if (voucher.type === "percent") {
    const calculated = Math.round((subtotal * voucher.value) / 100);
    return {
      productDiscount: Math.min(calculated, voucher.maxDiscount),
      shippingDiscount: 0,
      appliedVoucher: voucher,
      voucherError: null,
    };
  }

  if (voucher.type === "fixed") {
    return {
      productDiscount: Math.min(voucher.value, subtotal),
      shippingDiscount: 0,
      appliedVoucher: voucher,
      voucherError: null,
    };
  }

  return {
    productDiscount: 0,
    shippingDiscount: Math.min(voucher.value, shippingCost),
    appliedVoucher: voucher,
    voucherError: null,
  };
}

export function calculateCartTotals(
  items: CartItem[],
  shippingMethodId: ShippingMethodId,
  voucherCode: string | null = null,
  cityId = "yogyakarta"
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalWeightGrams = calculateTotalWeightGrams(items);
  const billableKg = calculateBillableKg(totalWeightGrams);
  const shippingCost = calculateShippingCost(
    shippingMethodId,
    totalWeightGrams,
    subtotal,
    cityId
  );

  const voucherResult = calculateVoucherDiscount(
    voucherCode,
    subtotal,
    shippingCost
  );

  const grandTotal = Math.max(
    0,
    subtotal -
      voucherResult.productDiscount +
      Math.max(0, shippingCost - voucherResult.shippingDiscount)
  );

  return {
    itemCount,
    totalWeightGrams,
    billableKg,
    subtotal,
    shippingCost,
    productDiscount: voucherResult.productDiscount,
    shippingDiscount: voucherResult.shippingDiscount,
    grandTotal,
    voucherError: voucherResult.voucherError,
    appliedVoucher: voucherResult.appliedVoucher,
  };
}

export function getFreshnessInfo(
  roastedAt: string,
  referenceDate: Date = new Date("2026-12-21T07:00:00Z")
): FreshnessInfo {
  const roastTime = new Date(`${roastedAt}T00:00:00Z`).getTime();
  const refTime = referenceDate.getTime();
  if (Number.isNaN(roastTime)) {
    return { daysSinceRoast: 0, label: "Batch Baru", tone: "fresh" };
  }
  const diffDays = Math.max(
    0,
    Math.floor((refTime - roastTime) / (1000 * 60 * 60 * 24))
  );

  if (diffDays <= 3) {
    return {
      daysSinceRoast: diffDays,
      label: diffDays === 0 ? "Disangrai Hari Ini" : `Disangrai ${diffDays} Hari Lalu`,
      tone: "fresh",
    };
  }
  if (diffDays <= 14) {
    return {
      daysSinceRoast: diffDays,
      label: `Peak Flavor • ${diffDays} Hari`,
      tone: "peak",
    };
  }
  return {
    daysSinceRoast: diffDays,
    label: `Batch ${diffDays} Hari`,
    tone: "restock",
  };
}

export function formatIndonesianDate(isoDate: string): string {
  const date = new Date(
    isoDate.includes("T") ? isoDate : `${isoDate}T00:00:00Z`
  );
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export function getLowestPrice(product: Product): ProductVariant {
  return product.variants.reduce((min, variant) =>
    variant.price < min.price ? variant : min
  );
}

export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilterState
): Product[] {
  const searchLower = filters.search?.trim().toLowerCase() ?? "";
  const weightFilter = filters.weight ? Number(filters.weight) : null;

  const filtered = products.filter((product) => {
    if (
      filters.category &&
      filters.category !== "semua" &&
      product.category !== filters.category
    ) {
      return false;
    }
    if (
      filters.roast &&
      filters.roast !== "semua" &&
      product.roastLevel !== filters.roast
    ) {
      return false;
    }
    if (
      filters.flavor &&
      filters.flavor !== "semua" &&
      product.flavorProfile !== filters.flavor
    ) {
      return false;
    }
    if (
      weightFilter !== null &&
      !Number.isNaN(weightFilter) &&
      !product.variants.some((variant) => variant.weightGrams === weightFilter)
    ) {
      return false;
    }
    if (filters.readyOnly && product.batch.stockRemaining <= 0) {
      return false;
    }
    if (searchLower) {
      const haystack = [
        product.name,
        product.origin,
        product.flavorProfile,
        product.process,
        ...product.tastingNotes,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(searchLower)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  const sortMode = filters.sort ?? "populer";
  sorted.sort((a, b) => {
    switch (sortMode) {
      case "harga-terendah":
        return getLowestPrice(a).price - getLowestPrice(b).price;
      case "harga-tertinggi":
        return getLowestPrice(b).price - getLowestPrice(a).price;
      case "terbaru":
        return b.batch.roastedAt.localeCompare(a.batch.roastedAt);
      case "rating":
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      case "populer":
      default:
        return (
          Number(b.isPopular) - Number(a.isPopular) ||
          b.reviewCount - a.reviewCount
        );
    }
  });

  return sorted;
}

export function generateOrderId(): string {
  const now = new Date();
  const datePart = `${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SNR-${datePart}-${randomPart}`;
}

export function generateSubscriptionId(): string {
  const suffix = String(Date.now()).slice(-6);
  return `SUB-${suffix}`;
}

export function generateVirtualAccount(bank: string, orderId: string): string {
  const prefixMap: Record<string, string> = {
    BCA: "827708",
    Mandiri: "890220",
    BNI: "880814",
    BRI: "128009",
  };
  const prefix = prefixMap[bank] ?? "827708";
  const digits = orderId.replace(/\D/g, "").slice(-8).padStart(8, "4");
  return `${prefix}${digits}`;
}

export function createSampleOrder(orderId: string): OrderRecord | null {
  const sampleProduct = ROASTERY_DATA.products[0];
  const sampleVariant = sampleProduct.variants[2];
  if (!sampleProduct || !sampleVariant) {
    return null;
  }
  const normalizedId = orderId.toUpperCase();
  if (!normalizedId.startsWith("SNR-")) {
    return null;
  }
  const items: CartItem[] = [
    {
      key: `${sampleProduct.id}-${sampleVariant.id}-sedang-once`,
      productId: sampleProduct.id,
      slug: sampleProduct.slug,
      name: sampleProduct.name,
      image: sampleProduct.images[0],
      variantId: sampleVariant.id,
      weightLabel: sampleVariant.weightLabel,
      weightGrams: sampleVariant.weightGrams,
      grindId: "sedang",
      grindLabel: "Sedang / V60",
      unitPrice: sampleVariant.price,
      originalUnitPrice: sampleVariant.originalPrice,
      quantity: 2,
      batchCode: sampleProduct.batch.code,
      roastedAt: sampleProduct.batch.roastedAt,
      isSubscription: false,
      intervalWeeks: null,
      discountPercent: 0,
    },
  ];
  const totals = calculateCartTotals(items, "reguler", null, "yogyakarta");
  return {
    id: normalizedId,
    createdAt: "2026-12-20T09:15:00Z",
    status: "Menunggu Pembayaran",
    customer: {
      name: "Pelanggan Sangrai Nusantara",
      phone: "0812-0000-0000",
      email: "pelanggan@contoh.id",
      cityId: "yogyakarta",
      cityName: "Yogyakarta & Sleman",
      address: "Jl. Kaliurang KM 5, Sleman",
      postalCode: "55281",
      notes: "Titip di resepsionis",
    },
    items,
    shippingMethodId: "reguler",
    shippingLabel: "Reguler (2–4 Hari)",
    shippingEta: "2–4 hari kerja seluruh Indonesia",
    paymentMethodId: "qris",
    paymentLabel: "QRIS Instan",
    voucherCode: null,
    totalWeightGrams: totals.totalWeightGrams,
    billableKg: totals.billableKg,
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    productDiscount: totals.productDiscount,
    shippingDiscount: totals.shippingDiscount,
    grandTotal: totals.grandTotal,
    paidAt: null,
  };
}
