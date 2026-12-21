"use client";

import { useMemo, useState } from "react";
import {
  filterAndSortProducts,
  formatWeight,
  type CategoryInfo,
  type Product,
  type SortOption,
} from "@/lib/roastery";
import { CoffeeCard } from "@/app/_components/coffee-card";

interface CatalogClientProps {
  products: Product[];
  categories: CategoryInfo[];
  flavorProfiles: string[];
  weights: number[];
  initialFilters: {
    category: string;
    roast: string;
    flavor: string;
    weight: string;
    search: string;
    sort: SortOption;
  };
}

export function CatalogClient({
  products,
  categories,
  flavorProfiles,
  weights,
  initialFilters,
}: CatalogClientProps) {
  const [category, setCategory] = useState(initialFilters.category);
  const [roast, setRoast] = useState(initialFilters.roast);
  const [flavor, setFlavor] = useState(initialFilters.flavor);
  const [weight, setWeight] = useState(initialFilters.weight);
  const [readyOnly, setReadyOnly] = useState(false);
  const [search, setSearch] = useState(initialFilters.search);
  const [sort, setSort] = useState<SortOption>(initialFilters.sort);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        category,
        roast,
        flavor,
        weight: weight === "semua" ? undefined : weight,
        readyOnly,
        search,
        sort,
      }),
    [products, category, roast, flavor, weight, readyOnly, search, sort]
  );

  const handleReset = (): void => {
    setCategory("semua");
    setRoast("semua");
    setFlavor("semua");
    setWeight("semua");
    setReadyOnly(false);
    setSearch("");
    setSort("populer");
  };

  const hasActiveFilter =
    category !== "semua" ||
    roast !== "semua" ||
    flavor !== "semua" ||
    weight !== "semua" ||
    readyOnly ||
    search.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Search & Category Pills */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari asal kopi, tasting notes, atau snack..."
            aria-label="Cari produk"
            className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-medium text-muted-foreground" htmlFor="sort-select">
            Urutkan
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            className="h-10 rounded-full border border-input bg-card px-3.5 text-xs font-semibold text-foreground"
          >
            <option value="populer">Paling Populer</option>
            <option value="terbaru">Batch Terbaru</option>
            <option value="harga-terendah">Harga Terendah</option>
            <option value="harga-tertinggi">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory("semua")}
          className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
            category === "semua"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:border-primary/45"
          }`}
        >
          Semua Produk
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              category === cat.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-primary/45"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Facet Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface-elevated p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Tingkat sangrai
          <select
            value={roast}
            onChange={(event) => setRoast(event.target.value)}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground"
          >
            <option value="semua">Semua sangrai</option>
            <option value="Light">Light Roast</option>
            <option value="Medium">Medium Roast</option>
            <option value="Dark">Dark Roast</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Profil rasa
          <select
            value={flavor}
            onChange={(event) => setFlavor(event.target.value)}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground"
          >
            <option value="semua">Semua profil rasa</option>
            {flavorProfiles.map((profile) => (
              <option key={profile} value={profile}>
                {profile}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Berat kemasan
          <select
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground"
          >
            <option value="semua">Semua berat</option>
            {weights.map((grams) => (
              <option key={grams} value={String(grams)}>
                {formatWeight(grams)}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col justify-end gap-2">
          <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={readyOnly}
              onChange={(event) => setReadyOnly(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>Ready stock batch aktif</span>
          </label>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Menampilkan <strong className="text-foreground">{filtered.length}</strong>{" "}
          dari {products.length} produk
        </span>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer font-semibold text-primary hover:underline"
          >
            Reset semua filter
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center">
          <p className="text-base font-semibold text-foreground">
            Tidak ada produk yang cocok dengan filter Anda
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Coba longgarkan filter tingkat sangrai, profil rasa, atau kata kunci.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <CoffeeCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
