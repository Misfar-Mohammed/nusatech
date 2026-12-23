"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck,
  Check,
  GitCompare,
  Star,
  ArrowLeft,
  RefreshCw,
  Bell,
} from "lucide-react";
import type { Product, Review } from "@/types/database";
import { formatIDR } from "@/lib/format";
import { useStore } from "@/lib/store";
import { subscribeProductAlertAction } from "@/app/actions/extras";

interface ProductDetailViewProps {
  product: Product;
  reviews: (Review & { reviewer_name?: string })[];
}

export function ProductDetailView({ product, reviews }: ProductDetailViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const { addToCart, isWishlisted, toggleWishlist, recordViewed, showToast } = useStore();

  useEffect(() => {
    recordViewed(product.id);
  }, [product.id, recordViewed]);

  const colors = product.colors?.length ? product.colors : [{ name: "Default", hex: "#14171F" }];
  const storages = product.storages?.length ? product.storages : ["Standard"];

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedStorage, setSelectedStorage] = useState(storages[0]);
  const [viewSide, setViewSide] = useState<"front" | "specs">("front");
  const [buttonState, setButtonState] = useState<"idle" | "adding" | "added">("idle");
  const [stockError, setStockError] = useState<string | null>(null);

  const activeColor = colors[selectedColorIdx] ?? colors[0];
  const wished = isWishlisted(product.id);

  const handleAdd = () => {
    if (product.stock <= 0 || buttonState === "adding") return;
    setStockError(null);
    setButtonState("adding");

    setTimeout(
      () => {
        const res = addToCart({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price_idr: product.price_idr,
          image_url: product.image_url,
          selectedColor: activeColor.name,
          selectedStorage,
          maxStock: product.stock,
        });

        if (!res.ok) {
          setStockError(res.reason ?? "Could not add item.");
          setButtonState("idle");
          return;
        }
        setButtonState("added");
        setTimeout(() => setButtonState("idle"), 1400);
      },
      shouldReduceMotion ? 0 : 220
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex min-h-[48px] items-center gap-2 text-sm font-semibold text-[var(--nusa-muted)] hover:text-[var(--nusa-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to shop
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-12">
        {/* Left: Interactive Visual Stage (inspired by functions.mp4) */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-5 sm:p-6">
            {/* Flip / Swipe Stage */}
            <AnimatePresence mode="wait">
              {viewSide === "front" ? (
                <motion.div
                  key={`front-${activeColor.name}`}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.4, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
                  className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F4F5F7] sm:aspect-[4/3]"
                >
                  <Image
                    src={product.image_url}
                    alt={`${product.name} in ${activeColor.name}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-4 sm:p-6"
                  />
                  {/* Subtle color indicator pill */}
                  <div className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[var(--nusa-ink)] shadow-xs">
                    <span
                      className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
                      style={{ backgroundColor: activeColor.hex }}
                    />
                    {activeColor.name}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="specs"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, rotateY: 16 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                  className="flex aspect-[4/3] w-full flex-col justify-center rounded-2xl bg-white p-6"
                >
                  <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Key specifications</h2>
                  <dl className="mt-4 divide-y divide-[var(--nusa-border)] text-sm">
                    {Object.entries(product.specs || {}).map(([key, val]) => (
                      <div key={key} className="flex justify-between gap-4 py-2.5">
                        <dt className="capitalize text-[var(--nusa-muted)]">{key.replace("_", " ")}</dt>
                        <dd className="text-right font-semibold text-[var(--nusa-ink)]">{val}</dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Color Swatches & View Controls Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setViewSide((s) => (s === "front" ? "specs" : "front"))}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-white/80"
              >
                <RefreshCw className="h-4 w-4 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                <span>{viewSide === "front" ? "Tap to see specs" : "Tap for photo"}</span>
              </button>

              <div className="flex items-center gap-2">
                {colors.length > 1 && (
                  <div
                    className="flex items-center gap-2 rounded-xl bg-white px-3 py-2"
                    role="radiogroup"
                    aria-label="Choose color"
                  >
                    {colors.map((c, idx) => (
                      <button
                        key={c.name}
                        type="button"
                        role="radio"
                        aria-checked={idx === selectedColorIdx}
                        aria-label={c.name}
                        onClick={() => {
                          setSelectedColorIdx(idx);
                          setViewSide("front");
                        }}
                        className={`h-7 w-7 rounded-full border-2 transition-transform ${
                          idx === selectedColorIdx
                            ? "scale-110 border-[var(--nusa-orange)] ring-2 ring-[var(--nusa-orange)]/30"
                            : "border-gray-200 hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
                  className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl bg-white px-3 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-white/80"
                >
                  <Heart
                    className={`h-5 w-5 ${wished ? "fill-[var(--nusa-orange)] text-[var(--nusa-orange)]" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Details, Variants, Add to Cart */}
        <div className="lg:col-span-6">
          <p className="text-sm font-semibold text-[var(--nusa-orange-dark)]">{product.brand}</p>
          <h1 className="mt-1 text-3xl font-bold text-[var(--nusa-ink)] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-bold text-[var(--nusa-ink)] sm:text-3xl">
              {formatIDR(product.price_idr)}
            </span>
            {product.original_price_idr && (
              <span className="text-base text-[var(--nusa-muted)] line-through">
                {formatIDR(product.original_price_idr)}
              </span>
            )}
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                product.stock > 0
                  ? "bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <p className="mt-4 text-base text-[var(--nusa-muted)]">{product.description}</p>

          {/* Storage / Variant Selection with Animated Active Pill */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[var(--nusa-ink)]">Storage / Variant</span>
              <span className="text-[var(--nusa-muted)]">{selectedStorage}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {storages.map((st) => {
                const active = st === selectedStorage;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStorage(st)}
                    className={`relative min-h-[48px] overflow-hidden rounded-xl border px-5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[var(--nusa-ink)] text-white"
                        : "border-[var(--nusa-border)] bg-white text-[var(--nusa-ink)] hover:border-[var(--nusa-ink)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="storage-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-[var(--nusa-ink)]"
                      />
                    )}
                    <span className="relative z-10">{st}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {stockError && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {stockError}
            </div>
          )}

          {/* Primary Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              disabled={product.stock <= 0 || buttonState === "adding"}
              onClick={handleAdd}
              className={`flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl px-6 text-base font-semibold text-white transition-colors ${
                buttonState === "added"
                  ? "bg-emerald-700"
                  : "bg-[var(--nusa-orange-dark)] hover:bg-[#a64207]"
              } disabled:bg-gray-300 disabled:text-gray-600`}
            >
              {buttonState === "adding" && <span>Adding...</span>}
              {buttonState === "added" && (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span>Added to cart</span>
                </>
              )}
              {buttonState === "idle" && (
                <span>{product.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
              )}
            </motion.button>

            <Link
              href="/cart"
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-[var(--nusa-border)] bg-white px-5 text-base font-semibold text-[var(--nusa-ink)] hover:border-[var(--nusa-ink)]"
            >
              View Cart
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {product.category === "phones" && (
              <Link
                href={`/compare?p1=${product.slug}`}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:underline"
              >
                <GitCompare className="h-4 w-4" aria-hidden="true" />
                Compare with another phone
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                const res = await subscribeProductAlertAction(
                  product.id,
                  product.stock === 0 ? "back_in_stock" : "price_drop"
                );
                showToast(
                  res.ok
                    ? product.stock === 0
                      ? "Back-in-stock alert saved!"
                      : "Price-drop alert saved!"
                    : res.error
                );
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#EAECEF] bg-white px-3 text-xs font-semibold text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
            >
              <Bell className="h-3.5 w-3.5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
              {product.stock === 0 ? "Notify when back in stock" : "Price-drop alert"}
            </button>
          </div>

          {/* Trust Badges */}
          <div className="mt-7 grid grid-cols-3 gap-3 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-4 text-center text-xs font-medium text-[var(--nusa-ink)]">
            <div className="flex flex-col items-center gap-1.5">
              <Truck className="h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
              <span>Free Standard Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RotateCcw className="h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
              <span>14-Day Easy Returns</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
              <span>1-Year Warranty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Buyer Reviews */}
      <section className="mt-14 border-t border-[var(--nusa-border)] pt-10" aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" className="text-2xl font-bold text-[var(--nusa-ink)]">
          Verified buyer reviews ({reviews.length})
        </h2>
        <p className="mt-1 text-sm text-[var(--nusa-muted)]">
          Only customers whose order has been delivered can post a review from My Orders.
        </p>

        {reviews.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-[var(--nusa-border)] bg-white p-6 text-sm text-[var(--nusa-muted)]">
            No reviews yet for {product.name}.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-[var(--nusa-border)] bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--nusa-ink)]">
                    {rev.reviewer_name || "Verified Buyer"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--nusa-orange-dark)]">
                    <Star className="h-4 w-4 fill-[var(--nusa-orange)] text-[var(--nusa-orange)]" aria-hidden="true" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--nusa-muted)]">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sticky Mobile Action Bar */}
      <div className="fixed inset-x-0 bottom-14 z-30 flex items-center justify-between gap-3 border-t border-[#EAECEF] bg-white px-4 py-2.5 shadow-lg md:hidden">
        <div>
          <div className="text-xs text-[var(--nusa-muted)]">{product.name}</div>
          <div className="text-base font-bold text-[var(--nusa-ink)]">
            {formatIDR(product.price_idr)}
          </div>
        </div>
        <button
          type="button"
          disabled={product.stock <= 0 || buttonState === "adding"}
          onClick={handleAdd}
          className="min-h-[44px] rounded-xl bg-[var(--nusa-orange-dark)] px-5 text-sm font-semibold text-white disabled:bg-gray-300"
        >
          {buttonState === "added" ? "Added" : product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  );
}
