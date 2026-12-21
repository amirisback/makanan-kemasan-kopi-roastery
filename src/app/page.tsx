import Image from "next/image";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import {
  formatIndonesianDate,
  formatRupiah,
  ROASTERY_DATA,
} from "@/lib/roastery";
import { HomeShowcase } from "./_components/home-showcase";

export default async function HomePage() {
  const { dict } = await getCurrentDictionary();
  const { brand, categories, reviews, vouchers, products } = ROASTERY_DATA;

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="kraft-grain border-b border-border bg-surface-elevated">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 lg:py-16">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fresh/30 bg-fresh-soft px-3 py-1 text-xs font-semibold text-fresh-foreground">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {dict.roastery.statusOpen} ({brand.operatingHours})
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-medium text-foreground">
                {dict.roastery.latestBatchLabel}: {brand.latestBatch.code}
              </span>
            </div>

            <h1 className="mt-5 min-w-0 text-3xl leading-[1.12] font-bold tracking-tight text-foreground wrap-break-word sm:text-4xl lg:text-5xl">
              {dict.home.title}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {dict.home.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/produk"
                className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {dict.home.deployNow}
              </Link>
              <Link
                href="/langganan"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-secondary"
              >
                {dict.home.documentation}
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Sangrai terakhir</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {formatIndonesianDate(brand.latestBatch.roastedAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pilihan kemasan</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  100g, 200g, 250g, 500g, 1kg
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Kirim cepat</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  Instan, Same Day, Reguler
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <Image
                src="/images/hero-roastery.webp"
                alt="Koleksi pouch kopi Sangrai Nusantara dan botol cold brew gula aren"
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Voucher Strip */}
      <section
        aria-label="Promo voucher aktif"
        className="border-b border-border bg-card"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3 sm:px-6">
          {vouchers.map((voucher) => (
            <div
              key={voucher.code}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {voucher.title}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  Min. {formatRupiah(voucher.minSubtotal)}
                </p>
              </div>
              <span className="shrink-0 rounded-lg border border-primary/30 bg-background px-2.5 py-1 font-mono text-xs font-bold text-primary">
                {voucher.code}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Products with Interactive Filter Tabs */}
      <HomeShowcase products={products} />

      {/* Categories Grid */}
      <section className="border-y border-border bg-surface-elevated">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Jelajahi koleksi
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Dari biji kopi single origin hingga camilan pendamping seduhan.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/produk?category=${category.id}`}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/45"
              >
                <div className="relative aspect-square bg-surface-kraft">
                  <Image
                    src={category.image}
                    alt={category.label}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary">
                    {category.label}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Highlight */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-primary/25 bg-surface-kraft p-6 sm:p-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
          <div>
            <span className="inline-flex rounded-full bg-fresh-soft px-3 py-1 text-xs font-semibold text-fresh-foreground">
              Langganan Bulanan Otomatis
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.roastery.subscriptionBannerTitle}
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.roastery.subscriptionBannerDesc}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/langganan"
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Atur Jadwal Langganan
              </Link>
              <Link
                href="/produk?category=house-blend"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                Lihat House Blend
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ROASTERY_DATA.subscriptionPlans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-2xl border border-border bg-card p-4"
              >
                <span className="text-xs font-semibold text-fresh">
                  {plan.badge}
                </span>
                <p className="mt-1 text-base font-bold text-foreground">
                  {plan.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  -{plan.discountPercent}%
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {plan.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-20">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.roastery.reviewsTitle}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pengalaman pelanggan yang memesan ulang langsung dari storefront.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center gap-0.5 text-warning" aria-label={`${review.rating} dari 5 bintang`}>
                {Array.from({ length: review.rating }).map((_, idx) => (
                  <svg
                    key={idx}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                  </svg>
                ))}
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                “{review.comment}”
              </p>
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-sm font-semibold text-foreground">
                  {review.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {review.city} — {review.product}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
