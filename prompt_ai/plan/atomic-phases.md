# Atomic Phases — Sangrai Nusantara Roastery (D2C E-Commerce)

Rencana implementasi atomic berurutan untuk membangun storefront **Sangrai Nusantara Roastery** (Makanan Kemasan & Kopi Roastery) di Next.js 16 (App Router, React 19, TypeScript Strict, Tailwind CSS v4, Serwist PWA).

## Phase 1 — Design System, Brand Identity & Template Alignment
- [x] Audit `AGENTS.md`, `GUIDELINE.md`, `prompt_ai/prompt.md`, dan `prompt_ai/requirement.md`.
- [ ] Tulis ulang `src/app/globals.css` dengan token warna Warm Espresso & Kraft Paper (`#faf6f0`, `#7c2d12`, `#92400e`, dark mode `#120d0a`, aksen fresh-roast emerald `#15803d`), `@theme inline`, utility `overflow-x: clip`, `:focus-visible`, dan `prefers-reduced-motion`.
- [ ] Perbarui `src/app/layout.tsx`, `src/app/manifest.ts`, `src/app/sitemap.ts`, dan `src/lib/seo.ts` ke brand **Sangrai Nusantara Roastery**.
- [ ] Perbarui `src/dictionaries/id.json` dan `src/dictionaries/en.json` secara simetris (mempertahankan seluruh key lama agar tes i18n tetap lulus).
- [ ] Hapus rute demo `src/app/demo-encryption/` sesuai `GUIDELINE.md`, tanpa menghapus utilitas keamanan (`crypto.ts`, `obfuscator.ts`, `env.ts`, `rate-limiter.ts`, `security-guards.ts`, `sw.ts`, `proxy.ts`, `instrumentation.ts`).

## Phase 2 — Data Dummy, Aset SVG & Core Domain Engine
- [ ] Buat `src/data/roastery.json` berisi:
  - Kopi specialty: Single Origin, House Blend, Drip Bag, Cold Brew
  - Makanan kemasan pendamping: Granola, Cookies, Snack/Sambal kemasan
  - Varian berat (`100g`, `200g`, `250g`, `500g`, `1kg`) & gilingan (`Biji Utuh`, `Halus/Espresso`, `Sedang/V60`, `Kasar/French Press`)
  - Tasting notes, origin, tingkat sangrai (`Light`, `Medium`, `Dark`), proses pasca-panen, kode/tanggal/stok batch sangrai
  - Paket langganan, voucher, tarif ongkir (`Instan`, `Same Day`, `Reguler`), metode pembayaran (`QRIS`, `VA`, `E-Wallet`), ulasan pelanggan, info operasional
- [ ] Buat aset visual SVG kemasan artisan di `public/images/` (pouch kopi, drip bag box, botol cold brew, granola, cookies, sambal/snack kemasan, ilustrasi hero) sehingga tidak ada broken URL.
- [ ] Buat `src/lib/roastery.ts` (type definitions & helper murni kalkulasi harga varian, langganan, total berat, ongkir, voucher, freshness indicator, filter/sort).
- [ ] Buat `src/lib/pixel.ts` (wrapper aman Meta/TikTok/GA4 dengan event `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase` + logger mode dev).
- [ ] Buat `src/lib/roastery-store.ts` (store `localStorage` persisten berbasis `useSyncExternalStore` untuk keranjang, langganan, dan pesanan).

## Phase 3 — Shared UI Components (`src/app/_components/`)
- [ ] `theme-toggle.tsx` — Switcher light/dark mode tanpa hydration mismatch.
- [ ] `pixel-tracker.tsx` — Tracker event otomatis untuk halaman & produk.
- [ ] `roast-batch-badge.tsx` — Badge batch sangrai & indikator kesegaran.
- [ ] `tasting-notes-chip.tsx` — Chip catatan rasa.
- [ ] `weight-grind-selector.tsx` — Pemilih berat & tingkat gilingan dengan update harga/stok real-time.
- [ ] `coffee-card.tsx` — Kartu produk mobile-first dengan diskon, harga jelas, tasting notes, dan tombol aksi cepat.
- [ ] `shipping-calculator.tsx` — Kalkulator ongkir `Instan` / `Same Day` / `Reguler` berdasarkan berat dinamis.
- [ ] `cart-drawer.tsx` — Slide-over drawer keranjang belanja.
- [ ] `site-header.tsx` — Header navigasi sticky, status operasional, theme toggle, tombol keranjang.
- [ ] `site-footer.tsx` — Footer lengkap jam buka, alamat, kontak, kurir, dan metode bayar.
- [ ] `store-provider.tsx` — Host client untuk `CartDrawer` dan toast notifikasi.

## Phase 4 — Pages & User Flows (App Router)
- [ ] `/` — Homepage: status operasional & badge batch sangrai terbaru di hero, filter `#Populer`, kategori utama, produk terlaris, highlight langganan bulanan, ulasan pelanggan.
- [ ] `/produk` — Katalog dengan filter kategori, tingkat sangrai, profil rasa, berat, ready stock, sorting, dan pencarian.
- [ ] `/produk/[slug]` — Detail produk: galeri, origin & tasting notes, batch sangrai & freshness indicator, selector berat & gilingan, sekali beli vs langganan, estimasi ongkir.
- [ ] `/langganan` — Konfigurator langganan 2/4 minggu sekali + diskon otomatis + daftar langganan aktif tersimpan.
- [ ] `/keranjang` — Kelola qty/varian, total berat pengiriman dinamis (`berat × qty`), voucher, ringkasan biaya.
- [ ] `/checkout` — Form alamat, kurir `Instan`/`Same Day`/`Reguler`, simulasi pembayaran `QRIS`/`VA`/`E-Wallet`, redirect invoice.
- [ ] `/pesanan/[id]` — Invoice, instruksi pembayaran (QRIS/VA/E-Wallet), batch sangrai yang dikirim, status pengiriman & simulasi bayar.

## Phase 5 — Testing, Quality Gate & Deployment Prep
- [ ] Tambah unit test `src/lib/__tests__/roastery.test.ts` (berat/ongkir, varian harga, langganan, voucher, freshness, filter).
- [ ] Verifikasi `bun run typecheck` (0 error).
- [ ] Verifikasi `bun run lint` (0 error).
- [ ] Verifikasi `bun test` (semua lulus).
- [ ] Verifikasi `bun run build` (sukses tanpa error).
- [ ] Commit dan push ke `origin master`.
