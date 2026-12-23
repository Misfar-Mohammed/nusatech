"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import type { Product } from "@/types/database";
import { formatIDR, CATEGORY_LABELS } from "@/lib/format";
import { QuickAddButton } from "@/components/QuickAddButton";
import { useStore } from "@/lib/store";

interface AnimatedProductCardProps {
  product: Product;
  showCategory?: boolean;
  showStockBadge?: boolean;
  showWishlistButton?: boolean;
}

export function AnimatedProductCard({
  product,
  showCategory = false,
  showStockBadge = false,
  showWishlistButton = false,
}: AnimatedProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist } = useStore();
  const wished = isWishlisted(product.id);

  const discountPct = product.original_price_idr
    ? Math.round(
        ((product.original_price_idr - product.price_idr) / product.original_price_idr) * 100
      )
    : 0;

  return (
    <motion.div
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className="group relative flex h-full flex-col rounded-2xl border border-[#EAECEF] bg-white p-2.5 shadow-2xs transition-shadow hover:border-[#F26A10]/50 hover:shadow-md sm:p-4"
    >
      {showWishlistButton && (
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[var(--nusa-ink)] shadow-xs transition-colors hover:bg-[var(--nusa-soft)] sm:right-6 sm:top-6 sm:h-10 sm:w-10"
        >
          <Heart
            className={`h-4 w-4 sm:h-5 sm:w-5 ${wished ? "fill-[var(--nusa-orange)] text-[var(--nusa-orange)]" : ""}`}
            aria-hidden="true"
          />
        </button>
      )}

      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col">
        {/* Consistent Seamless Studio Stage */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F5F7]">
          {discountPct > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-md bg-[#F26A10] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs sm:left-2.5 sm:top-2.5 sm:px-2 sm:text-[11px]">
              {discountPct}% OFF
            </span>
          )}
          {showStockBadge && !showWishlistButton && (
            <span className="absolute right-2 top-2 z-10 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-[#C2500A] shadow-xs sm:right-2.5 sm:top-2.5 sm:px-2 sm:text-[11px]">
              {product.stock > 0 ? `${product.stock} left` : "Out"}
            </span>
          )}
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
            className="object-contain p-2 transition-transform duration-300 group-hover:scale-105 sm:p-3"
          />
        </div>

        <div className="mt-2.5 flex flex-1 flex-col justify-between sm:mt-3.5">
          <div>
            <div className="text-[11px] font-medium text-[var(--nusa-muted)] sm:text-xs">
              {showCategory
                ? CATEGORY_LABELS[product.category] ?? product.brand
                : product.brand}
            </div>
            <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
              {product.name}
            </h3>
            <p className="mt-1 hidden line-clamp-2 text-xs text-[var(--nusa-muted)] sm:block">
              {product.short_description}
            </p>
          </div>

          <div className="mt-2.5 flex items-end justify-between gap-2 sm:mt-3.5">
            <div className="min-w-0">
              <div className="truncate text-[13px] font-bold text-[var(--nusa-ink)] sm:text-base">
                {formatIDR(product.price_idr)}
              </div>
              {product.original_price_idr ? (
                <div className="truncate text-[11px] text-[var(--nusa-muted)] line-through sm:text-xs">
                  {formatIDR(product.original_price_idr)}
                </div>
              ) : (
                <div className="h-[15px] sm:h-[18px]" aria-hidden="true" />
              )}
            </div>
            <QuickAddButton product={product} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
