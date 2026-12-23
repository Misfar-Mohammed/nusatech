"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { Product } from "@/types/database";
import { useStore } from "@/lib/store";
import { formatIDR } from "@/lib/format";

export function WishlistClient({ products }: { products: Product[] }) {
  const { wishlist, toggleWishlist } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Saved items</h1>
      <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
        Phones and accessories you saved for later.
      </p>

      {saved.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--nusa-border)] bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-[var(--nusa-ink)]">Your wishlist is empty</h2>
          <p className="mt-2 text-base text-[var(--nusa-muted)]">
            Tap the heart icon on any item in the shop to save it here.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex min-h-[48px] items-center rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
          >
            Browse shop
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--nusa-border)] bg-white p-4"
            >
              <Link href={`/products/${item.slug}`}>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--nusa-soft)]">
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <h2 className="mt-3 text-lg font-bold text-[var(--nusa-ink)]">{item.name}</h2>
                <p className="mt-1 text-base font-bold text-[var(--nusa-orange-dark)]">
                  {formatIDR(item.price_idr)}
                </p>
              </Link>

              <div className="mt-4 flex gap-2">
                <Link
                  href={`/products/${item.slug}`}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white hover:bg-[#a64207]"
                >
                  Choose options
                </Link>
                <button
                  type="button"
                  onClick={() => toggleWishlist(item.id)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-[var(--nusa-border)] text-[var(--nusa-muted)] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
