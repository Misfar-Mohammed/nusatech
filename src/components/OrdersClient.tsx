"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import type { Order, OrderStatus } from "@/types/database";
import { formatIDR } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  accepted: "bg-blue-100 text-blue-900",
  packed: "bg-indigo-100 text-indigo-900",
  shipped: "bg-orange-100 text-orange-900",
  delivered: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-900",
  cancelled: "bg-gray-200 text-gray-800",
};

export function OrdersClient({
  initialOrders,
  userId,
}: {
  initialOrders: Order[];
  userId: string;
}) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [tab, setTab] = useState<"all" | "ongoing" | "delivered">("all");

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`orders-user-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const updated = payload.new as Order;
            setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
          } else if (payload.eventType === "INSERT") {
            const inserted = payload.new as Order;
            setOrders((prev) => [inserted, ...prev.filter((o) => o.id !== inserted.id)]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const filtered = orders.filter((o) => {
    if (tab === "ongoing") {
      return ["pending", "accepted", "packed", "shipped"].includes(o.status);
    }
    if (tab === "delivered") {
      return o.status === "delivered";
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">My Orders</h1>
      <p className="mt-1 text-base text-[var(--nusa-muted)]">
        Status updates appear here automatically in real time.
      </p>

      {/* Filter Tabs */}
      <div className="mt-6 flex gap-2 border-b border-[var(--nusa-border)] pb-3">
        {(
          [
            { id: "all", label: "All Orders" },
            { id: "ongoing", label: "Ongoing" },
            { id: "delivered", label: "Delivered" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-[var(--nusa-orange-dark)] text-white"
                : "bg-[var(--nusa-soft)] text-[var(--nusa-ink)] hover:bg-[#ffe5d0]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[var(--nusa-border)] bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
          <h2 className="mt-3 text-xl font-bold text-[var(--nusa-ink)]">No orders here yet</h2>
          <p className="mt-1.5 text-sm text-[var(--nusa-muted)]">
            When you place an order, you can track every step from this page.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex min-h-[48px] items-center rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
          >
            Browse shop
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex min-h-[84px] items-center justify-between gap-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-4 transition-colors hover:border-[var(--nusa-orange)]"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-bold text-[var(--nusa-ink)]">{order.order_number}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      STATUS_BADGE[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <div className="mt-1 text-sm text-[var(--nusa-muted)]">
                  {new Date(order.created_at).toLocaleDateString("en-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {formatIDR(order.total_idr)}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--nusa-muted)]" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
