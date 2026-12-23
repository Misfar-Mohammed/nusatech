"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Clock, XCircle, ArrowLeft, Loader2, Star, Printer, RotateCcw } from "lucide-react";
import type { Order, OrderItem, OrderStatus } from "@/types/database";
import { formatIDR } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { cancelOrderAction, submitReviewAction } from "@/app/actions/orders";
import { submitReturnRequestAction } from "@/app/actions/extras";
import { useStore } from "@/lib/store";

const STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: "pending", label: "Order Placed", desc: "Waiting for shop confirmation" },
  { key: "accepted", label: "Accepted", desc: "Confirmed by NusaTech team" },
  { key: "packed", label: "Packed", desc: "Boxed and ready for courier" },
  { key: "shipped", label: "Shipped", desc: "On the way to your address" },
  { key: "delivered", label: "Delivered", desc: "Package arrived safely" },
];

export function OrderTrackingClient({
  initialOrder,
  items,
  reviewedProductIds,
  productMeta = {},
}: {
  initialOrder: Order;
  items: OrderItem[];
  reviewedProductIds: string[];
  productMeta?: Record<string, { slug: string; image_url: string; stock: number; price_idr: number }>;
}) {
  const router = useRouter();
  const { addToCart } = useStore();
  const [order, setOrder] = useState<Order>(initialOrder);
  const [returnReason, setReturnReason] = useState("Defective or damaged");
  const [returnDetails, setReturnDetails] = useState("");
  const [returnSent, setReturnSent] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const [reviewedIds, setReviewedIds] = useState<string[]>(reviewedProductIds);
  const [ratingMap, setRatingMap] = useState<Record<string, number>>({});
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});
  const [reviewSaving, setReviewSaving] = useState<string | null>(null);

  // Realtime subscription to this specific order
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`order-${order.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          setOrder(payload.new as Order);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order.id]);

  const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);
  const isClosedNegative = order.status === "rejected" || order.status === "cancelled";

  const handleCancel = async () => {
    setCancelling(true);
    setActionMsg(null);
    const res = await cancelOrderAction(order.id);
    setCancelling(false);
    setConfirmCancel(false);
    if (!res.ok) {
      setActionMsg(res.error);
      return;
    }
    setOrder((prev) => ({ ...prev, status: "cancelled" }));
    setActionMsg("Order cancelled and stock returned.");
  };

  const handleReviewSubmit = async (productId: string) => {
    const rating = ratingMap[productId] ?? 5;
    const comment = commentMap[productId] ?? "";
    setReviewSaving(productId);
    setActionMsg(null);

    const res = await submitReviewAction({
      productId,
      orderId: order.id,
      rating,
      comment,
    });
    setReviewSaving(null);

    if (!res.ok) {
      setActionMsg(res.error);
      return;
    }
    setReviewedIds((prev) => [...prev, productId]);
    setActionMsg("Thank you! Your verified review is now live.");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/orders"
        className="inline-flex min-h-[48px] items-center gap-2 text-sm font-semibold text-[var(--nusa-muted)] hover:text-[var(--nusa-ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Orders
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--nusa-ink)] sm:text-3xl">
            {order.order_number}
          </h1>
          <p className="mt-1 text-sm text-[var(--nusa-muted)]">
            Placed on{" "}
            {new Date(order.created_at).toLocaleString("en-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/orders/${order.id}/invoice`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#EAECEF] bg-white px-4 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Invoice
          </Link>
          <button
            type="button"
            onClick={() => {
              let addedCount = 0;
              items.forEach((item) => {
                const meta = productMeta[item.product_id];
                const res = addToCart(
                  {
                    productId: item.product_id,
                    slug: meta?.slug || "",
                    name: item.product_name,
                    price_idr: meta?.price_idr ?? item.unit_price_idr,
                    image_url: meta?.image_url || "/nusatech-orange-icon.png",
                    selectedColor: item.selected_color || "Standard",
                    selectedStorage: item.selected_storage || "Standard",
                    maxStock: meta?.stock ?? 0,
                  },
                  item.quantity
                );
                if (res.ok) addedCount++;
              });
              if (addedCount > 0) {
                router.push("/cart");
              } else {
                setActionMsg("These items are currently out of stock or unavailable.");
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--nusa-soft)] px-4 text-sm font-semibold text-[var(--nusa-orange-dark)] hover:bg-[#ffe5d0]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reorder
          </button>
          {order.status === "pending" && !confirmCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="min-h-[44px] rounded-xl border border-red-300 bg-white px-5 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Confirmation before destructive Cancel */}
      {confirmCancel && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-900">
            Cancel this pending order? Your reserved stock will be released.
          </p>
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800"
            >
              {cancelling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Yes, cancel order
            </button>
            <button
              type="button"
              onClick={() => setConfirmCancel(false)}
              className="min-h-[44px] rounded-xl border border-[var(--nusa-border)] bg-white px-4 text-sm font-semibold text-[var(--nusa-ink)]"
            >
              Keep order
            </button>
          </div>
        </div>
      )}

      {actionMsg && (
        <div role="status" className="mt-4 rounded-xl border border-[var(--nusa-orange)] bg-[var(--nusa-soft)] px-4 py-3 text-sm font-medium text-[var(--nusa-ink)]">
          {actionMsg}
        </div>
      )}

      {/* Status Timeline */}
      <section className="mt-6 rounded-2xl border border-[var(--nusa-border)] bg-white p-6">
        <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Order status</h2>

        {isClosedNegative ? (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <div className="font-bold capitalize text-red-900">Order {order.status}</div>
              {order.rejection_reason && (
                <p className="mt-1 text-sm text-red-800">Reason: {order.rejection_reason}</p>
              )}
            </div>
          </div>
        ) : (
          <ol className="mt-5 space-y-5">
            {STEPS.map((step, idx) => {
              const completed = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <li key={step.key} className="flex items-start gap-4">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                      completed
                        ? "border-[var(--nusa-orange)] bg-[var(--nusa-orange)] text-white"
                        : "border-[var(--nusa-border)] bg-white text-[var(--nusa-muted)]"
                    }`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  </span>
                  <div>
                    <div
                      className={`text-base font-bold ${
                        isCurrent ? "text-[var(--nusa-orange-dark)]" : "text-[var(--nusa-ink)]"
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="text-sm text-[var(--nusa-muted)]">{step.desc}</div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Items & Delivery Details */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[var(--nusa-border)] bg-white p-6">
          <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Items</h2>
          <ul className="mt-4 divide-y divide-[var(--nusa-border)] text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 py-3">
                <div>
                  <div className="font-semibold text-[var(--nusa-ink)]">
                    {item.product_name} × {item.quantity}
                  </div>
                  <div className="text-xs text-[var(--nusa-muted)]">
                    {item.selected_color} · {item.selected_storage}
                  </div>
                </div>
                <span className="font-semibold text-[var(--nusa-ink)]">
                  {formatIDR(item.line_total_idr)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-[var(--nusa-border)] pt-3 text-base font-bold">
            <span>Total</span>
            <span>{formatIDR(order.total_idr)}</span>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--nusa-border)] bg-white p-6 text-sm">
          <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Delivery &amp; payment</h2>
          <dl className="mt-4 space-y-2.5">
            <div>
              <dt className="text-[var(--nusa-muted)]">Recipient</dt>
              <dd className="font-semibold text-[var(--nusa-ink)]">
                {order.customer_name} ({order.customer_phone})
              </dd>
            </div>
            <div>
              <dt className="text-[var(--nusa-muted)]">Address</dt>
              <dd className="font-medium text-[var(--nusa-ink)]">{order.delivery_address}</dd>
            </div>
            <div>
              <dt className="text-[var(--nusa-muted)]">Payment</dt>
              <dd className="font-semibold text-[var(--nusa-ink)]">
                {order.payment_method === "cod" ? "Cash on Delivery" : "Demo Bank Transfer"}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Verified Review Form (only when delivered) */}
      {order.status === "delivered" && (
        <section className="mt-6 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6">
          <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Review your delivered items</h2>
          <div className="mt-4 space-y-4">
            {items.map((item) => {
              const alreadyReviewed = reviewedIds.includes(item.product_id);
              const rating = ratingMap[item.product_id] ?? 5;
              const comment = commentMap[item.product_id] ?? "";
              return (
                <div key={item.id} className="rounded-xl border border-[var(--nusa-border)] bg-white p-4">
                  <div className="font-bold text-[var(--nusa-ink)]">{item.product_name}</div>
                  {alreadyReviewed ? (
                    <p className="mt-2 text-sm font-medium text-emerald-700">
                      Review submitted — thank you!
                    </p>
                  ) : (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-[var(--nusa-muted)]">Rating:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setRatingMap((prev) => ({ ...prev, [item.product_id]: star }))
                            }
                            aria-label={`${star} stars`}
                            className="p-1"
                          >
                            <Star
                              className={`h-5 w-5 ${
                                star <= rating
                                  ? "fill-[var(--nusa-orange)] text-[var(--nusa-orange)]"
                                  : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={comment}
                        onChange={(e) =>
                          setCommentMap((prev) => ({ ...prev, [item.product_id]: e.target.value }))
                        }
                        placeholder="Share how the product works for you..."
                        className="w-full rounded-xl border border-[var(--nusa-border)] p-3 text-sm"
                      />
                      <button
                        type="button"
                        disabled={reviewSaving === item.product_id}
                        onClick={() => handleReviewSubmit(item.product_id)}
                        className="min-h-[44px] rounded-xl bg-[var(--nusa-orange-dark)] px-5 text-sm font-semibold text-white hover:bg-[#a64207]"
                      >
                        {reviewSaving === item.product_id ? "Submitting..." : "Submit Review"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 14-Day Return Request (only when delivered) */}
      {order.status === "delivered" && (
        <section className="mt-6 rounded-2xl border border-[#EAECEF] bg-white p-6">
          <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Need a return? (14-day window)</h2>
          {returnSent ? (
            <p className="mt-2 text-sm font-semibold text-emerald-700">
              Return request submitted. Our team will review and reply shortly.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              <select
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#EAECEF] px-3 text-sm"
              >
                <option>Defective or damaged</option>
                <option>Wrong item or color</option>
                <option>Changed mind (sealed box)</option>
              </select>
              <textarea
                rows={2}
                value={returnDetails}
                onChange={(e) => setReturnDetails(e.target.value)}
                placeholder="Describe the issue..."
                className="w-full rounded-xl border border-[#EAECEF] p-3 text-sm"
              />
              <button
                type="button"
                onClick={async () => {
                  const res = await submitReturnRequestAction({
                    orderId: order.id,
                    reason: returnReason,
                    details: returnDetails,
                  });
                  if (!res.ok) {
                    setActionMsg(res.error);
                    return;
                  }
                  setReturnSent(true);
                }}
                className="min-h-[44px] rounded-xl border border-[#EAECEF] bg-[#F7F8FA] px-4 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
              >
                Request Return
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
