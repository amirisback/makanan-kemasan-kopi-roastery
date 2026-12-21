import Link from "next/link";
import { ROASTERY_DATA } from "@/lib/roastery";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-surface-elevated text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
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
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                </svg>
              </span>
              <span className="text-base font-bold tracking-tight">
                {ROASTERY_DATA.brand.shortName}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {ROASTERY_DATA.brand.tagline}
            </p>
            <p className="inline-flex items-center gap-2 rounded-full border border-fresh/25 bg-fresh-soft px-3 py-1 text-xs font-semibold text-fresh-foreground">
              {ROASTERY_DATA.brand.status}: {ROASTERY_DATA.brand.roastSchedule}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Navigasi</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-primary">
                  Katalog Kopi & Pantry
                </Link>
              </li>
              <li>
                <Link href="/langganan" className="hover:text-primary">
                  Langganan Bulanan
                </Link>
              </li>
              <li>
                <Link href="/keranjang" className="hover:text-primary">
                  Keranjang Belanja
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-primary">
                  Checkout Otomatis
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Jam Buka & Lokasi
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="font-medium text-foreground">
                {ROASTERY_DATA.brand.operatingHours}
              </li>
              <li>{ROASTERY_DATA.brand.sameDayCutoff}</li>
              <li>{ROASTERY_DATA.brand.address}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Kontak & Layanan
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>WhatsApp: {ROASTERY_DATA.brand.whatsapp}</li>
              <li>Email: {ROASTERY_DATA.brand.email}</li>
              <li>Instagram: {ROASTERY_DATA.brand.instagram}</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["QRIS", "VA Bank", "E-Wallet", "Instan", "Same Day", "Reguler"].map(
                (label) => (
                  <span
                    key={label}
                    className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground"
                  >
                    {label}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {year} {ROASTERY_DATA.brand.name}. Semua hak dilindungi.</p>
          <p>Pesan langsung dari sangrai Yogyakarta ke meja seduh Anda.</p>
        </div>
      </div>
    </footer>
  );
}
