"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Product } from "@/types/database";
import { formatIDR, CATEGORY_LABELS } from "@/lib/format";
import { QuickAddButton } from "@/components/QuickAddButton";

interface AnimatedProductCardProps {
  product: Product;
  showCategory?: boolean;
  showStockBadge?: boolean;
}

export function AnimatedProductCard({
  product,
  showCategory = false,
  showStockBadge = false,
}: AnimatedProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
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
      className="group flex flex-col rounded-2xl border border-[#EAECEF] bg-white p-3 shadow-2xs transition-shadow hover:border-[#F26A10]/50 hover:shadow-md sm:p-4"
    >
      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F8FA]">
          {discountPct > 0 && (
            <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-[#F26A10] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
              {discountPct}% OFF
            </span>
          )}
          {showStockBadge && (
            <span className="absolute right-2.5 top-2.5 z-10 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#C2500A]">
              {product.stock > 0 ? `${product.stock} left` : "Out"}
            </span>
          )}
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="mt-3 flex flex-1 flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-[var(--nusa-muted)]">
              {showCategory
                ? CATEGORY_LABELS[product.category] ?? product.brand
                : product.brand}
            </div>
            <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
              {product.name}
            </h3>
            <p className="mt-1 hidden line-clamp-1 text-xs text-[var(--nusa-muted)] sm:block">
              {product.short_description}
            </p>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[var(--nusa-ink)] sm:text-base">
                {formatIDR(product.price_idr)}
              </div>
              {product.original_price_idr && (
                <div className="text-xs text-[var(--nusa-muted)] line-through">
                  {formatIDR(product.original_price_idr)}
                </div>
              )}
            </div>
            <QuickAddButton product={product} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
