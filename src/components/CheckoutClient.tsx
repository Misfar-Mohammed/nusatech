"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Truck, Banknote, Building2, Store, Tag, Bookmark } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatIDR } from "@/lib/format";
import { placeOrderAction } from "@/app/actions/orders";
import { validateCouponAction, saveAddressAction } from "@/app/actions/extras";
import type { SavedAddress } from "@/types/database";

const PICKUP_BRANCHES = [
  "Jakarta Selatan — Sudirman Showroom",
  "Bandung — Dago Tech Hub",
  "Surabaya — Tunjungan Plaza Point",
];

interface CheckoutClientProps {
  initialName: string;
  initialPhone: string;
  savedAddresses: SavedAddress[];
}

export function CheckoutClient({
  initialName,
  initialPhone,
  savedAddresses: initAddresses,
}: CheckoutClientProps) {
  const router = useRouter();
  const { cart, subtotalIdr, clearCart, showToast } = useStore();

  const [addresses, setAddresses] = useState<SavedAddress[]>(initAddresses);
  const [customerName, setCustomerName] = useState(initialName);
  const [customerPhone, setCustomerPhone] = useState(initialPhone);
  const [deliveryAddress, setDeliveryAddress] = useState(
    initAddresses[0]?.address_line || ""
  );
  const [saveNewAddress, setSaveNewAddress] = useState(false);

  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express" | "pickup">(
    "standard"
  );
  const [pickupBranch, setPickupBranch] = useState(PICKUP_BRANCHES[0]);
  const [pickupSlot, setPickupSlot] = useState("Tomorrow, 13:00 – 16:00 WIB");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer">("cod");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountIdr: number } | null>(
    null
  );
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `nt-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const deliveryFee = deliveryMethod === "express" ? 35000 : 0;
  const discountIdr = appliedCoupon?.discountIdr ?? 0;
  const totalIdr = Math.max(0, subtotalIdr - discountIdr + deliveryFee);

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

  const handleApplyCoupon = async () => {
    setCheckingCoupon(true);
    setCouponMsg(null);
    const res = await validateCouponAction(couponInput, subtotalIdr);
    setCheckingCoupon(false);
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponMsg(res.error);
      return;
    }
    setAppliedCoupon({ code: res.code, discountIdr: res.discountIdr });
    setCouponMsg(`Applied ${res.code} (-${formatIDR(res.discountIdr)})`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    if (saveNewAddress && deliveryMethod !== "pickup" && deliveryAddress.trim().length >= 10) {
      const savedRes = await saveAddressAction({
        label: "Saved",
        recipientName: customerName,
        phone: customerPhone,
        addressLine: deliveryAddress,
      });
      if (savedRes.ok && savedRes.address) {
        setAddresses((prev) => [savedRes.address as SavedAddress, ...prev]);
      }
    }

    const effectiveAddress =
      deliveryMethod === "pickup" ? `Showroom Pickup: ${pickupBranch}` : deliveryAddress;

    const res = await placeOrderAction({
      customerName,
      customerPhone,
      deliveryAddress: effectiveAddress,
      deliveryMethod,
      paymentMethod,
      idempotencyKey: idempotencyKeyRef.current,
      couponCode: appliedCoupon?.code,
      pickupBranch: deliveryMethod === "pickup" ? pickupBranch : undefined,
      pickupSlot: deliveryMethod === "pickup" ? pickupSlot : undefined,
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
          <section className="rounded-2xl border border-[#EAECEF] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">1. Contact &amp; address</h2>

            {addresses.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(addr.recipient_name);
                      setCustomerPhone(addr.phone);
                      setDeliveryAddress(addr.address_line);
                      showToast(`Loaded "${addr.label}" address`);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#EAECEF] bg-[var(--nusa-soft)] px-3 text-xs font-semibold text-[var(--nusa-ink)] hover:border-[var(--nusa-orange)]"
                  >
                    <Bookmark className="h-3.5 w-3.5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                    {addr.label}: {addr.recipient_name}
                  </button>
                ))}
              </div>
            )}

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
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-4 text-base"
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
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-4 text-base"
                />
              </div>

              {deliveryMethod !== "pickup" && (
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
                    className="mt-1.5 w-full rounded-xl border border-[#EAECEF] p-3.5 text-base"
                  />
                  <label className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--nusa-muted)]">
                    <input
                      type="checkbox"
                      checked={saveNewAddress}
                      onChange={(e) => setSaveNewAddress(e.target.checked)}
                      className="accent-[var(--nusa-orange)]"
                    />
                    Save this address for future orders
                  </label>
                </div>
              )}
            </div>
          </section>

          {/* Delivery / Pickup Option */}
          <section className="rounded-2xl border border-[#EAECEF] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">2. Delivery or pickup</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <label
                className={`flex min-h-[72px] cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 ${
                  deliveryMethod === "standard"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[#EAECEF]"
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
                  <div className="text-sm font-bold text-[var(--nusa-ink)]">Standard</div>
                  <div className="text-xs text-[var(--nusa-muted)]">2–4 days · Free</div>
                </div>
              </label>

              <label
                className={`flex min-h-[72px] cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 ${
                  deliveryMethod === "express"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[#EAECEF]"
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
                  <div className="text-sm font-bold text-[var(--nusa-ink)]">Express</div>
                  <div className="text-xs text-[var(--nusa-muted)]">Next day · {formatIDR(35000)}</div>
                </div>
              </label>

              <label
                className={`flex min-h-[72px] cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 ${
                  deliveryMethod === "pickup"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[#EAECEF]"
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === "pickup"}
                  onChange={() => setDeliveryMethod("pickup")}
                  className="mt-1 accent-[var(--nusa-orange)]"
                />
                <div>
                  <div className="flex items-center gap-1 text-sm font-bold text-[var(--nusa-ink)]">
                    <Store className="h-3.5 w-3.5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                    Pickup
                  </div>
                  <div className="text-xs text-emerald-700 font-semibold">Showroom · Free</div>
                </div>
              </label>
            </div>

            {deliveryMethod === "pickup" && (
              <div className="mt-4 grid gap-3 rounded-xl border border-[#EAECEF] bg-[#F7F8FA] p-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pk-branch" className="block text-xs font-semibold">Branch</label>
                  <select
                    id="pk-branch"
                    value={pickupBranch}
                    onChange={(e) => setPickupBranch(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#EAECEF] bg-white px-3 text-sm"
                  >
                    {PICKUP_BRANCHES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pk-slot" className="block text-xs font-semibold">Pickup time</label>
                  <select
                    id="pk-slot"
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#EAECEF] bg-white px-3 text-sm"
                  >
                    <option>Today, 16:00 – 19:00 WIB</option>
                    <option>Tomorrow, 10:00 – 13:00 WIB</option>
                    <option>Tomorrow, 13:00 – 16:00 WIB</option>
                  </select>
                </div>
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-[#EAECEF] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">3. Payment method</h2>
            <div className="mt-4 space-y-3">
              <label
                className={`flex min-h-[68px] cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  paymentMethod === "cod"
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[#EAECEF]"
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
                    : "border-[#EAECEF]"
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

        {/* Summary, Coupon & Place Order */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#EAECEF] bg-white p-6 shadow-xs">
            <h2 className="text-xl font-bold text-[var(--nusa-ink)]">Order summary</h2>
            <ul className="mt-4 divide-y divide-[#EAECEF] text-sm">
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

            {/* Promo Coupon */}
            <div className="mt-4 border-t border-[#EAECEF] pt-4">
              <label htmlFor="co-coupon" className="flex items-center gap-1.5 text-xs font-semibold text-[var(--nusa-ink)]">
                <Tag className="h-3.5 w-3.5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                Coupon code (try MAHASISWA10)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="co-coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#EAECEF] px-3 text-sm uppercase"
                />
                <button
                  type="button"
                  disabled={checkingCoupon}
                  onClick={handleApplyCoupon}
                  className="min-h-[44px] rounded-xl bg-[#14171F] px-4 text-xs font-semibold text-white hover:bg-black"
                >
                  {checkingCoupon ? "..." : "Apply"}
                </button>
              </div>
              {couponMsg && (
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <p className={`text-xs font-semibold ${appliedCoupon ? "text-emerald-700" : "text-red-600"}`}>
                    {couponMsg}
                  </p>
                  {appliedCoupon && (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput("");
                        setCouponMsg(null);
                      }}
                      className="text-xs font-semibold text-[var(--nusa-muted)] underline hover:text-[var(--nusa-ink)]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>

            <dl className="mt-4 space-y-2 border-t border-[#EAECEF] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--nusa-muted)]">Subtotal</dt>
                <dd className="font-semibold">{formatIDR(subtotalIdr)}</dd>
              </div>
              {discountIdr > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount ({appliedCoupon?.code})</dt>
                  <dd className="font-semibold">-{formatIDR(discountIdr)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="flex items-center gap-1.5 text-[var(--nusa-muted)]">
                  <Truck className="h-4 w-4" aria-hidden="true" /> Delivery
                </dt>
                <dd className="font-semibold">
                  {deliveryFee === 0 ? "Free" : formatIDR(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#EAECEF] pt-3 text-lg font-bold text-[var(--nusa-ink)]">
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
