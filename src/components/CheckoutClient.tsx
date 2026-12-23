"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Truck, Banknote, Building2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatIDR } from "@/lib/format";
import { placeOrderAction } from "@/app/actions/orders";

interface CheckoutClientProps {
  initialName: string;
  initialPhone: string;
}

export function CheckoutClient({ initialName, initialPhone }: CheckoutClientProps) {
  const router = useRouter();
  const { cart, subtotalIdr, clearCart } = useStore();

  const [customerName, setCustomerName] = useState(initialName);
  const [customerPhone, setCustomerPhone] = useState(initialPhone);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer">("cod");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // One idempotency key per checkout session prevents duplicate orders on double-click
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `nt-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const deliveryFee = deliveryMethod === "express" ? 35000 : 0;
  const totalIdr = subtotalIdr + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-[var(--nusa-ink)]">No items in cart</h1>
        <p className="mt-2 text-base text-[var(--nusa-muted)]">
          Add an item to your cart before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    const res = await placeOrderAction({
      customerName,
      customerPhone,
      deliveryAddress,
      deliveryMethod,
      paymentMethod,
      idempotencyKey: idempotencyKeyRef.current,
      items: cart.map((c) => ({
        product_id: c.productId,
        selected_color: c.selectedColor,
        selected_storage: c.selectedStorage,
        quantity: c.quantity,
      })),
    });

    if (!res.ok) {
      setSubmitting(false);
      setErrorMsg(res.error);
      return;
    }

    clearCart();
    router.push(`/orders/${res.orderId}/confirmed`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Checkout</h1>
      <p className="mt-1 text-base text-[var(--nusa-muted)]">
        Demo checkout — no real payment card data is collected.
      </p>

      {errorMsg && (
        <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Delivery Details */}
          <section className="rounded-2xl border border-[var(--nusa-border)] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">1. Delivery details</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="co-name" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                  Recipient name
                </label>
                <input
                  id="co-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Budi Santoso"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                  WhatsApp / Phone number
                </label>
                <input
                  id="co-phone"
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812 3456 7890"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
                />
              </div>
              <div>
                <label htmlFor="co-address" className="block text-sm font-semibold text-[var(--nusa-ink)]">
                  Full address (Street, District, City, Postal Code)
                </label>
                <textarea
                  id="co-address"
                  required
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Jl. Sudirman No. 12, Jakarta Selatan 12190"
                  className="mt-1.5 w-full rounded-xl border border-[var(--nusa-border)] p-3.5 text-base"
                />
              </div>
            </div>
          </section>

          {/* Delivery Option */}
          <section className="rounded-2xl border border-[var(--nusa-border)] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">2. Delivery option</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  deliveryMethod === "standard"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[var(--nusa-border)]"
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === "standard"}
                  onChange={() => setDeliveryMethod("standard")}
                  className="mt-1 accent-[var(--nusa-orange)]"
                />
                <div>
                  <div className="font-bold text-[var(--nusa-ink)]">Standard (2–4 days)</div>
                  <div className="text-sm font-semibold text-emerald-700">Free</div>
                </div>
              </label>

              <label
                className={`flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  deliveryMethod === "express"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[var(--nusa-border)]"
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === "express"}
                  onChange={() => setDeliveryMethod("express")}
                  className="mt-1 accent-[var(--nusa-orange)]"
                />
                <div>
                  <div className="font-bold text-[var(--nusa-ink)]">Express (Next day)</div>
                  <div className="text-sm font-semibold text-[var(--nusa-ink)]">{formatIDR(35000)}</div>
                </div>
              </label>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-[var(--nusa-border)] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">3. Payment method</h2>
            <div className="mt-4 space-y-3">
              <label
                className={`flex min-h-[68px] cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  paymentMethod === "cod"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[var(--nusa-border)]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-[var(--nusa-orange)]"
                />
                <Banknote className="h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                <div>
                  <div className="font-bold text-[var(--nusa-ink)]">Cash on Delivery (COD)</div>
                  <div className="text-xs text-[var(--nusa-muted)]">Pay in cash when your package arrives</div>
                </div>
              </label>

              <label
                className={`flex min-h-[68px] cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  paymentMethod === "bank_transfer"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[var(--nusa-border)]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="accent-[var(--nusa-orange)]"
                />
                <Building2 className="h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                <div>
                  <div className="font-bold text-[var(--nusa-ink)]">Demo Bank Transfer (BCA / Mandiri)</div>
                  <div className="text-xs text-[var(--nusa-muted)]">
                    Demo transfer instructions shown after order confirmation
                  </div>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Summary & Place Order */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6">
            <h2 className="text-xl font-bold text-[var(--nusa-ink)]">Order summary</h2>
            <ul className="mt-4 divide-y divide-[var(--nusa-border)] text-sm">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.selectedColor}-${item.selectedStorage}`}
                  className="flex justify-between gap-3 py-2.5"
                >
                  <div>
                    <div className="font-semibold text-[var(--nusa-ink)]">
                      {item.name} × {item.quantity}
                    </div>
                    <div className="text-xs text-[var(--nusa-muted)]">
                      {item.selectedColor} · {item.selectedStorage}
                    </div>
                  </div>
                  <span className="font-semibold text-[var(--nusa-ink)]">
                    {formatIDR(item.price_idr * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[var(--nusa-border)] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--nusa-muted)]">Subtotal</dt>
                <dd className="font-semibold">{formatIDR(subtotalIdr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="flex items-center gap-1.5 text-[var(--nusa-muted)]">
                  <Truck className="h-4 w-4" aria-hidden="true" /> Delivery
                </dt>
                <dd className="font-semibold">
                  {deliveryFee === 0 ? "Free" : formatIDR(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--nusa-border)] pt-3 text-lg font-bold text-[var(--nusa-ink)]">
                <dt>Total</dt>
                <dd>{formatIDR(totalIdr)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207] disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
              <span>{submitting ? "Placing order..." : "Place Order"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
