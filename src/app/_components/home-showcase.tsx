"use client";

import Link from "next/link";
import { useState } from "react";
import { ROASTERY_DATA, type Product } from "@/lib/roastery";
import { CoffeeCard } from "./coffee-card";

interface HomeShowcaseProps {
  products: Product[];
}

export function HomeShowcase({ products }: HomeShowcaseProps) {
  const [activeTab, setActiveTab] = useState<string>("populer");

  const tabs = [
    { id: "populer", label: "#Populer" },
    ...ROASTERY_DATA.categories.map((cat) => ({
      id: cat.id,
      label: cat.label,
    })),
  ];

  const visibleProducts =
    activeTab === "populer"
      ? products.filter((product) => product.isPopular)
      : products.filter((product) => product.category === activeTab);

  return (
    <section
      id="populer"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pilihan favorit pekan ini
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Filter cepat berdasarkan kategori atau langsung tambah varian standar
            ke keranjang.
          </p>
        </div>
        <Link
          href={
            activeTab === "populer"
              ? "/produk"
              : `/produk?category=${activeTab}`
          }
          className="inline-flex h-10 w-fit items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary"
        >
          Lihat semua katalog
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Filter kategori populer"
        className="mt-6 flex gap-2 overflow-x-auto pb-2"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/45 hover:bg-secondary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.slice(0, 6).map((product) => (
          <CoffeeCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
