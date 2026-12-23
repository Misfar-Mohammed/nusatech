"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, RotateCcw, ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatIDR } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    subtotalIdr,
    lastRemoved,
    updateQuantity,
    removeFromCart,
    undoRemove,
    clearLastRemoved,
  } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Your Cart</h1>
      <p className="mt-1 text-base text-[var(--nusa-muted)]">
        Review your items before checkout.
      </p>

      {/* Undo Toast Banner */}
      {lastRemoved && (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nusa-orange)] bg-[var(--nusa-soft)] px-4 py-3"
        >
          <p className="text-sm font-medium text-[var(--nusa-ink)]">
            Removed <strong>{lastRemoved.name}</strong> from your cart.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={undoRemove}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white hover:bg-[#a64207]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={clearLastRemoved}
              className="min-h-[40px] px-2 text-xs font-semibold text-[var(--nusa-muted)] hover:text-[var(--nusa-ink)]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--nusa-border)] bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-[var(--nusa-ink)]">Your cart is empty</h2>
          <p className="mt-2 text-base text-[var(--nusa-muted)]">
            Add a phone or accessory from the shop to get started.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
          >
            Browse shop
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-7">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}-${item.selectedStorage}`}
                className="flex gap-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-4"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--nusa-soft)]"
                >
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className="text-base font-bold text-[var(--nusa-ink)] hover:text-[var(--nusa-orange-dark)]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[var(--nusa-muted)]">
                        {item.selectedColor} · {item.selectedStorage}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.productId, item.selectedColor, item.selectedStorage)
                      }
                      aria-label={`Remove ${item.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--nusa-muted)] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center rounded-xl border border-[var(--nusa-border)] bg-white">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => {
                          if (item.quantity === 1) {
                            removeFromCart(item.productId, item.selectedColor, item.selectedStorage);
                          } else {
                            updateQuantity(
                              item.productId,
                              item.selectedColor,
                              item.selectedStorage,
                              item.quantity - 1
                            );
                          }
                        }}
                        className="flex h-11 w-11 items-center justify-center text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-[32px] text-center text-sm font-bold text-[var(--nusa-ink)]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={item.quantity >= item.maxStock}
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.selectedColor,
                            item.selectedStorage,
                            item.quantity + 1
                          )
                        }
                        className="flex h-11 w-11 items-center justify-center text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)] disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-bold text-[var(--nusa-ink)]">
                        {formatIDR(item.price_idr * item.quantity)}
                      </div>
                      {item.quantity >= item.maxStock && (
                        <div className="text-xs text-amber-700">Max stock ({item.maxStock})</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6">
              <h2 className="text-xl font-bold text-[var(--nusa-ink)]">Order summary</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--nusa-muted)]">Subtotal</dt>
                  <dd className="font-semibold text-[var(--nusa-ink)]">{formatIDR(subtotalIdr)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--nusa-muted)]">Standard delivery</dt>
                  <dd className="font-semibold text-emerald-700">Free</dd>
                </div>
                <div className="flex justify-between border-t border-[var(--nusa-border)] pt-3 text-base">
                  <dt className="font-bold text-[var(--nusa-ink)]">Estimated total</dt>
                  <dd className="font-bold text-[var(--nusa-ink)]">{formatIDR(subtotalIdr)}</dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
