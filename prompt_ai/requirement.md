## 🧠 Context

- **Nama Website:** Diserahkan ke AI (contoh: *Sangrai Nusantara Roastery*, *BijiLokal Coffee*, *Kopi & Pantry ID*)
- **Judul / Topik:** Makanan Kemasan & Kopi Roastery
- **Jenis Website:** E-Commerce (Toko Online → Checkout Otomatis)
- **Objective:** Membangun storefront E-Commerce D2C untuk **Makanan Kemasan & Kopi Roastery** lengkap dengan pilihan berat (`100g–1kg`), tingkat gilingan (`biji/halus/sedang/kasar`), info stok batch sangrai, opsi langganan bulanan, hitung ongkir instan/reguler otomatis, dan pembayaran online.
- **Alasan Bisnis:** Pesanan ritel harian bersifat cepat dan berulang (langganan bulanan), sehingga checkout otomatis menghilangkan beban balas chat manual untuk setiap pesanan kecil.
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Pecinta kopi rumahan (*home brewer*), pekerja kantor, kafe kecil, dan pembeli camilan/makanan kemasan artisan.
- **Tujuan Bisnis:** Mempercepat repeat order dan transaksi kecil 24 jam tanpa admin chat manual serta membangun basis pelanggan langganan bulanan.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero promo batch sangrai terbaru (fresh roast badge), kategori (Single Origin, House Blend, Drip Bag, Makanan Kemasan/Snack), produk terlaris dengan quick-info tasting notes, highlight langganan bulanan hemat, dan ulasan pelanggan.
2. **Katalog Produk** (`/produk`) — Filter kategori, tingkat sangrai (`Light`, `Medium`, `Dark`), profil rasa, berat tersedia, status batch ready stock, pengurutan, dan pencarian cepat.
3. **Detail Produk** (`/produk/[slug]`) — Foto kemasan & biji/produk, origin & tasting notes, tanggal & stok batch sangrai, pemilih berat (`100g`, `200g`, `250g`, `500g`, `1kg`) dan tingkat gilingan (`biji/halus/sedang/kasar`), opsi sekali beli vs langganan bulanan, estimasi ongkir instan/reguler, dan tombol "Tambah ke Keranjang".
4. **Paket Langganan Bulanan** (`/langganan`) — Konfigurator langganan kopi/camilan bulanan (pilih profil rasa, berat, gilingan, jadwal kirim 2/4 minggu sekali) dengan diskon otomatis.
5. **Keranjang Belanja** (`/keranjang` + Slide-over Drawer) — Ubah varian/qty, tampilkan total berat pengiriman otomatis, input voucher, dan ringkasan biaya.
6. **Checkout & Pembayaran** (`/checkout`) — Alamat pengiriman, hitung ongkir otomatis dengan pilihan `Instan` / `Same Day` / `Reguler`, simulasi pembayaran QRIS/VA/E-Wallet, dan tombol bayar.
7. **Status & Konfirmasi Pesanan** (`/pesanan/[id]`) — Ringkasan invoice, instruksi pembayaran, info batch sangrai yang dikirim, dan status pengiriman.

### Fitur Utama

- [ ] Pemilih berat (`100g–1kg`) & tingkat gilingan (`biji / halus / sedang / kasar`) dengan penyesuaian harga & stok real-time
- [ ] Indikator stok batch sangrai & tanggal roast (*freshness indicator*)
- [ ] Kalkulasi berat total otomatis untuk ongkir kurir `Instan`, `Same Day`, dan `Reguler`
- [ ] Opsi **Langganan Bulanan** hemat untuk repeat order otomatis
- [ ] Keranjang belanja persisten (`localStorage`), kode voucher, dan simulasi payment gateway (QRIS/VA/E-Wallet)
- [ ] Event tracker siap integrasi Pixel Iklan (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`)

### Desain & UI

- **Style:** Artisan Roastery & Modern Pantry D2C — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Espresso hangat, krem kertas kraft, aksen bersih dengan kontras kuat & tombol checkout jelas — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive
- **Dark Mode:** Wajib support

### Referensi Web

- [https://umkm-self-service.vercel.app/](https://umkm-self-service.vercel.app/) — Referensi langsung pola UMKM F&B self-service berbasis Next.js PWA (Bahasa Indonesia, status operasional & batch segar di hero, filter kategori `#Populer`, kartu produk menggugah selera dengan badge diskon & harga jelas, footer jam buka & kontak lengkap, dan dukungan light/dark mode).
