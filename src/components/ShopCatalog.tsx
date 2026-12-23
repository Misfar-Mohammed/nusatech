"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/types/database";
import { formatIDR } from "@/lib/format";
import { AnimatedProductCard } from "@/components/AnimatedProductCard";

interface ShopCatalogProps {
  products: Product[];
  initialCategory?: string;
  initialQuery?: string;
}

export function ShopCatalog({ products, initialCategory = "all", initialQuery = "" }: ShopCatalogProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState("all");
  const [maxPrice, setMaxPrice] = useState<number>(12000000);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand))).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (brand !== "all" && p.brand !== brand) return false;
      if (p.price_idr > maxPrice) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.short_description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price_idr - b.price_idr);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price_idr - a.price_idr);
    }
    return list;
  }, [products, query, category, brand, maxPrice, sortBy]);

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setBrand("all");
    setMaxPrice(12000000);
    setSortBy("featured");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nusa-ink)] sm:text-3xl">Shop NusaTech</h1>
          <p className="mt-1 text-sm text-[var(--nusa-muted)] sm:text-base">
            {filtered.length} {filtered.length === 1 ? "item" : "items"} available
          </p>
        </div>
        <Link
          href="/finder"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#EAECEF] bg-[var(--nusa-soft)] px-4 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:border-[var(--nusa-orange)]"
        >
          Not sure? Try Phone Finder →
        </Link>
      </div>

      {/* Search & Filters — clean 2-col on mobile, 12-col row on desktop */}
      <div className="mt-5 grid grid-cols-2 items-center gap-2.5 rounded-2xl border border-[#EAECEF] bg-white p-3.5 shadow-2xs sm:gap-3 sm:p-4 md:grid-cols-12">
        <div className="relative col-span-2 md:col-span-4">
          <label htmlFor="shop-search" className="sr-only">
            Search phones and accessories
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nusa-muted)]"
            aria-hidden="true"
          />
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Galaxy, vivo, earbuds..."
            className="min-h-[44px] w-full rounded-xl border border-[#EAECEF] bg-[#F4F5F7] pl-10 pr-4 text-sm text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)] focus:bg-white sm:text-base"
          />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[#EAECEF] bg-white px-2.5 text-sm text-[var(--nusa-ink)] sm:px-3"
          >
            <option value="all">All categories</option>
            <option value="phones">Phones</option>
            <option value="audio">Audio</option>
            <option value="wearables">Wearables</option>
            <option value="power">Power</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>

        <div className="col-span-1 md:col-span-2">
          <label htmlFor="filter-brand" className="sr-only">
            Brand
          </label>
          <select
            id="filter-brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[#EAECEF] bg-white px-2.5 text-sm text-[var(--nusa-ink)] sm:px-3"
          >
            <option value="all">All brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="col-span-2 sm:col-span-1 md:col-span-2">
          <label htmlFor="filter-sort" className="sr-only">
            Sort by
          </label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
            className="min-h-[44px] w-full rounded-xl border border-[#EAECEF] bg-white px-2.5 text-sm text-[var(--nusa-ink)] sm:px-3"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="col-span-2 flex flex-col justify-center px-1 sm:col-span-1 md:col-span-2">
          <label htmlFor="filter-price" className="flex items-center justify-between text-xs font-semibold text-[var(--nusa-ink)]">
            <span className="inline-flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Max
            </span>
            <span>{formatIDR(maxPrice)}</span>
          </label>
          <input
            id="filter-price"
            type="range"
            min={500000}
            max={12000000}
            step={500000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="mt-1.5 accent-[var(--nusa-orange)]"
          />
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#EAECEF] bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-[var(--nusa-ink)]">No matching items found</h2>
          <p className="mt-2 text-base text-[var(--nusa-muted)]">
            Try clearing one of your filters or raising the maximum price.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {filtered.map((product) => (
            <AnimatedProductCard
              key={product.id}
              product={product}
              showCategory
              showWishlistButton
            />
          ))}
        </div>
      )}
    </div>
  );
}
