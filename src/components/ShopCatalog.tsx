"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, SlidersHorizontal, Heart, X } from "lucide-react";
import type { Product } from "@/types/database";
import { formatIDR, CATEGORY_LABELS } from "@/lib/format";
import { useStore } from "@/lib/store";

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
  const { isWishlisted, toggleWishlist } = useStore();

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Shop NusaTech</h1>
          <p className="mt-1 text-base text-[var(--nusa-muted)]">
            {filtered.length} {filtered.length === 1 ? "item" : "items"} available
          </p>
        </div>
        <Link
          href="/finder"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] px-4 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:border-[var(--nusa-orange)]"
        >
          Not sure? Try Phone Finder →
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="mt-6 grid items-center gap-3 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <label htmlFor="shop-search" className="sr-only">
            Search phones and accessories
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--nusa-muted)]"
            aria-hidden="true"
          />
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Galaxy, vivo, earbuds..."
            className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white pl-11 pr-4 text-base text-[var(--nusa-ink)] focus:border-[var(--nusa-orange)]"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white px-3 text-base text-[var(--nusa-ink)]"
          >
            <option value="all">All categories</option>
            <option value="phones">Phones</option>
            <option value="audio">Audio</option>
            <option value="wearables">Wearables</option>
            <option value="power">Power</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-brand" className="sr-only">
            Brand
          </label>
          <select
            id="filter-brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white px-3 text-base text-[var(--nusa-ink)]"
          >
            <option value="all">All brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-sort" className="sr-only">
            Sort by
          </label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
            className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white px-3 text-base text-[var(--nusa-ink)]"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-col justify-center md:col-span-2">
          <label htmlFor="filter-price" className="flex items-center justify-between text-xs font-semibold text-[var(--nusa-ink)]">
            <span className="inline-flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Max price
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
        <div className="mt-10 rounded-2xl border border-[var(--nusa-border)] bg-white p-10 text-center">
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
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => {
            const wished = isWishlisted(product.id);
            return (
              <div
                key={product.id}
                className="group relative flex flex-col rounded-2xl border border-[var(--nusa-border)] bg-white p-4 transition-colors hover:border-[var(--nusa-orange)]"
              >
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                  className="absolute right-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[var(--nusa-ink)] shadow-xs hover:bg-[var(--nusa-soft)]"
                >
                  <Heart
                    className={`h-5 w-5 ${wished ? "fill-[var(--nusa-orange)] text-[var(--nusa-orange)]" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col">
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--nusa-soft)]">
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-[var(--nusa-muted)]">
                        <span>{product.brand}</span>
                        <span>{CATEGORY_LABELS[product.category] ?? product.category}</span>
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-[var(--nusa-ink)]">
                        {product.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm text-[var(--nusa-muted)]">
                        {product.short_description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-bold text-[var(--nusa-ink)]">
                          {formatIDR(product.price_idr)}
                        </div>
                        {product.original_price_idr && (
                          <div className="text-xs text-[var(--nusa-muted)] line-through">
                            {formatIDR(product.original_price_idr)}
                          </div>
                        )}
                      </div>
                      <span
                        className={`rounded-md px-2 py-1 text-xs font-semibold ${
                          product.stock > 0
                            ? "bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
