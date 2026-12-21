Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `prompt_ai\requirement.md` (atau `requirement.md` di folder ini)
- **Judul Website:** Makanan Kemasan & Kopi Roastery
- **Kategori:** E-Commerce (Toko Online → Checkout Otomatis)
- **Bentuk:** Storefront D2C makanan kemasan & biji kopi sangrai dengan pilihan berat, gilingan, stok batch sangrai, hitung ongkir instan/reguler, dan checkout otomatis.
- **Alasan:** Transaksi cepat, cocok untuk langganan bulanan, tidak perlu balas chat manual tiap pesanan kecil.
- **Referensi Web:** [https://umkm-self-service.vercel.app/](https://umkm-self-service.vercel.app/) — adaptasi pengalaman F&B UMKM yang cepat, hangat, mobile-first, badge status buka/batch baru, filter kategori `#Populer`, kartu produk dengan harga & diskon jelas, footer kontak & jam operasional, light/dark mode, dan PWA.

## ⚠️ Constraints & Rules

- Wajib menyediakan transaksi cepat end-to-end tanpa perlu chat manual: pilih varian berat (`100g`, `200g`, `250g`, `500g`, `1kg`) & tingkat gilingan (`Biji Utuh / Whole Bean`, `Halus / Espresso`, `Sedang / V60-Pour Over`, `Kasar / French Press-Cold Brew`) atau varian rasa makanan kemasan → tampilkan stok batch sangrai aktif & tanggal roast → tambah ke keranjang / pilih langganan bulanan → hitung ongkir `Instan` / `Same Day` / `Reguler` → checkout otomatis (QRIS/VA/E-Wallet simulasi).
- Berat total keranjang wajib dihitung dinamis dari varian berat × kuantitas agar simulasi tarif ongkir akurat.
- Sertakan catatan rasa (*tasting notes*), asal origin, tingkat sangrai (*light / medium / dark roast*), proses pasca-panen, dan badge stok batch sangrai yang realistis.
- State keranjang belanja dan langganan bulanan wajib persisten di `localStorage`.
- Sediakan wrapper event tracking e-commerce (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`) siap integrasi Meta/TikTok Pixel & GA4.

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk produk kopi specialty (single origin, house blend, drip bag, cold brew) & makanan kemasan pendamping (granola, cookies, sambal/snack kemasan), varian berat (`100g–1kg`), opsi gilingan, info batch sangrai & stok, tarif ongkir instan/reguler, voucher, dan metode payment gateway.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens, dark mode)
  2. Buat shared components (`header`, `footer`, `coffee-card`, `weight-grind-selector`, `roast-batch-badge`, `tasting-notes-chip`, `cart-drawer`, `shipping-calculator`, `pixel-tracker`, dll)
  3. Buat halaman satu per satu (`/`, `/produk`, `/produk/[slug]`, `/langganan`, `/keranjang`, `/checkout`, `/pesanan/[id]`)
  4. Polish: animasi, transitions, responsive check (mobile-first), dan verifikasi hitung berat/ongkir + checkout
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
