"use client";

import { Plus } from "lucide-react";
import type { Product } from "@/types/database";
import { useStore } from "@/lib/store";

export function QuickAddButton({ product }: { product: Product }) {
  const { addToCart, showToast } = useStore();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price_idr: product.price_idr,
      image_url: product.image_url,
      selectedColor: product.colors?.[0]?.name || "Standard",
      selectedStorage: product.storages?.[0] || "Standard",
      maxStock: product.stock,
    });
    if (!res.ok && res.reason) {
      showToast(res.reason);
    }
  };

  return (
    <button
      type="button"
      disabled={product.stock <= 0}
      onClick={handleQuickAdd}
      aria-label={`Quick add ${product.name} to cart`}
      title="Quick add to cart"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)] transition-colors hover:bg-[var(--nusa-orange-dark)] hover:text-white disabled:opacity-40"
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
