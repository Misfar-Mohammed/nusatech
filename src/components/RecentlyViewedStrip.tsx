"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/database";
import { useStore } from "@/lib/store";
import { formatIDR } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

export function RecentlyViewedStrip({ products }: { products: Product[] }) {
  const { recentlyViewed } = useStore();
  const { t } = useLanguage();

  const items = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  if (items.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="text-lg font-bold text-[var(--nusa-ink)] sm:text-xl">
        {t.recentlyViewed}
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.slug}`}
            className="flex flex-col rounded-2xl border border-[#EAECEF] bg-white p-3 transition-shadow hover:shadow-sm"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F5F7]">
              <Image
                src={item.image_url}
                alt={item.name}
                fill
                sizes="160px"
                className="object-contain p-2"
              />
            </div>
            <div className="mt-2 truncate text-xs font-bold text-[var(--nusa-ink)]">
              {item.name}
            </div>
            <div className="text-xs font-semibold text-[var(--nusa-orange-dark)]">
              {formatIDR(item.price_idr)}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
